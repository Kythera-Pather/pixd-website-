document.addEventListener('DOMContentLoaded', () => {

    // --- A. Custom Modal Alert Function ---
    const showAlert = (message, type = 'success') => {
        // Remove any existing modals
        const existingModal = document.querySelector('.modal-overlay');
        if (existingModal) {
            existingModal.remove();
        }

        // Create the modal structure
        const modalOverlay = document.createElement('div');
        modalOverlay.classList.add('modal-overlay');

        const iconClass = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        modalOverlay.innerHTML = `
            <div class="custom-alert-box ${type}">
                <i class="fas ${iconClass}"></i>
                <p>${message}</p>
                <button class="cta-button modal-ok-btn">OK</button>
            </div>
        `;

        document.body.appendChild(modalOverlay);

        // Show the modal with a slight delay for the transition
        setTimeout(() => modalOverlay.classList.add('show'), 10);

        // Function to close the modal
        const closeModal = () => {
            modalOverlay.classList.remove('show');
            // Remove from DOM after transition ends
            modalOverlay.addEventListener('transitionend', () => modalOverlay.remove());
        };

        // Close when the "OK" button is clicked
        const okButton = modalOverlay.querySelector('.modal-ok-btn');
        okButton.addEventListener('click', closeModal);
    };

    // --- A. Universal Cart Icon Updater ---
    // This function runs on every page to keep the cart icon count accurate.
    const updateCartIcon = () => {
        const cart = JSON.parse(localStorage.getItem('tylaCart')) || [];
        const cartCountElement = document.querySelector('.cart-item-count');
        
        if (cartCountElement) {
            if (cart.length > 0) {
                cartCountElement.textContent = cart.length;
                cartCountElement.style.display = 'flex'; // Make it visible
            } else {
                cartCountElement.style.display = 'none'; // Hide it if cart is empty
            }
        }
    };

    // Run the update function as soon as the page loads
    updateCartIcon();


    // --- 1. Responsive Navigation (Hamburger Menu) ---
    const hamburger = document.querySelector('.hamburger-menu');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }


    // --- 2. Product Detail Page: Image Gallery ---
    const mainImage = document.querySelector('.main-product-image');
    const thumbnails = document.querySelectorAll('.thumbnail');

    if (mainImage && thumbnails.length > 0) {
        thumbnails.forEach(thumbnail => {
            thumbnail.addEventListener('click', () => {
                // Change the main image source
                mainImage.src = thumbnail.src;

                // Update the active state for thumbnails
                thumbnails.forEach(t => t.classList.remove('active'));
                thumbnail.classList.add('active');
            });
        });
    }


    // --- 3. Product Detail Page: Quantity Selector ---
    const minusBtn = document.querySelector('.quantity-btn[aria-label="Decrease quantity"]');
    const plusBtn = document.querySelector('.quantity-btn[aria-label="Increase quantity"]');
    const quantityValue = document.querySelector('.quantity-value');

    if (minusBtn && plusBtn && quantityValue) {
        plusBtn.addEventListener('click', () => {
            let currentQuantity = parseInt(quantityValue.textContent, 10);
            quantityValue.textContent = currentQuantity + 1;
        });

        minusBtn.addEventListener('click', () => {
            let currentQuantity = parseInt(quantityValue.textContent, 10);
            if (currentQuantity > 1) {
                quantityValue.textContent = currentQuantity - 1;
            }
        });
    }

    // --- 4. Product Detail Page: Add to Cart ---
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            // 1. Get product info from the page
            const productName = document.querySelector('.product-info h1').textContent;
            const productPrice = document.querySelector('.product-info .price').textContent;
            const productImage = document.querySelector('.main-product-image').src;
            const selectedSize = document.querySelector('#size').value;
            const selectedQuantity = parseInt(document.querySelector('.quantity-value').textContent, 10);

            // 2. Create a product object
            const product = {
                id: `${productName}-${selectedSize}`, // Unique ID for product + size
                name: productName,
                price: productPrice,
                image: productImage,
                size: selectedSize,
                quantity: selectedQuantity
            };

            // 3. Add to localStorage
            let cart = JSON.parse(localStorage.getItem('tylaCart')) || [];
            
            // Check if item already exists
            const existingItemIndex = cart.findIndex(item => item.id === product.id);
            if (existingItemIndex > -1) {
                // Update quantity if it exists
                cart[existingItemIndex].quantity += product.quantity;
            } else {
                // Add new item if it doesn't
                cart.push(product);
            }

            localStorage.setItem('tylaCart', JSON.stringify(cart));

            // 4. Give user feedback and redirect
            showAlert(`${product.name} has been added to your cart!`);
            updateCartIcon(); // Update icon immediately
            // We no longer need a timeout to redirect, user clicks OK to proceed.
        });
    }
    

    // --- 5. Cart Page Logic ---
    const cartItemsList = document.querySelector('.cart-items-list');

    if (cartItemsList) {
        const subtotalElement = document.getElementById('cart-subtotal');
        const totalElement = document.getElementById('cart-total');

        const displayCartItems = () => {
            const cart = JSON.parse(localStorage.getItem('tylaCart')) || [];
            cartItemsList.innerHTML = ''; // Clear static items
            let subtotal = 0;

            if (cart.length === 0) {
                cartItemsList.innerHTML = '<p>Your cart is empty.</p>';
                subtotalElement.textContent = 'R0.00';
                totalElement.textContent = 'R0.00';
                return;
            }

            cart.forEach(item => {
                // Create the cart item HTML
                const cartItemHTML = `
                    <div class="cart-item" data-item-id="${item.id}">
                        <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                        <div class="cart-item-details">
                            <h2>${item.name}</h2>
                            <p>Size: ${item.size}</p>
                            <p>Quantity: ${item.quantity}</p>
                        </div>
                        <div class="cart-item-price">${item.price}</div>
                        <button class="remove-item-btn" aria-label="Remove item">&times;</button>
                    </div>
                `;
                cartItemsList.insertAdjacentHTML('beforeend', cartItemHTML);

                // Calculate subtotal
                const priceValue = parseFloat(item.price.replace('R', ''));
                subtotal += priceValue * item.quantity;
            });

            // Update totals on the page
            subtotalElement.textContent = `R${subtotal.toFixed(2)}`;
            totalElement.textContent = `R${subtotal.toFixed(2)}`; // Assuming no shipping/taxes yet
        };

        // Handle removing items
        cartItemsList.addEventListener('click', (event) => {
            if (event.target.classList.contains('remove-item-btn')) {
                const cartItem = event.target.closest('.cart-item');
                if (cartItem) {
                    const itemIdToRemove = cartItem.dataset.itemId;
                    
                    let cart = JSON.parse(localStorage.getItem('tylaCart')) || [];
                    cart = cart.filter(item => item.id !== itemIdToRemove);
                    localStorage.setItem('tylaCart', JSON.stringify(cart));

                    // Re-render the cart and update the header icon
                    displayCartItems();
                    updateCartIcon();
                }
            }
        });

        // Initial display of cart items when the page loads
        displayCartItems();
    }

    // --- 6. Checkout Page Logic ---
    const checkoutItemSummary = document.getElementById('checkout-item-summary');
    if (checkoutItemSummary) {
        const cart = JSON.parse(localStorage.getItem('tylaCart')) || [];
        const subtotalElement = document.getElementById('checkout-subtotal');
        const totalElement = document.getElementById('checkout-total');
        const shippingCost = 10.00; // Example fixed shipping
        let subtotal = 0;

        if (cart.length === 0) {
            checkoutItemSummary.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const itemHTML = `
                    <div class="checkout-summary-item">
                        <span class="item-name">${item.name} (x${item.quantity})</span>
                        <span class="item-price">${item.price}</span>
                    </div>
                `;
                checkoutItemSummary.insertAdjacentHTML('beforeend', itemHTML);

                // Calculate subtotal
                const priceValue = parseFloat(item.price.replace('R', ''));
                subtotal += priceValue * item.quantity;
            });
        }

        const total = subtotal + shippingCost;
        subtotalElement.textContent = `R${subtotal.toFixed(2)}`;
        totalElement.textContent = `R${total.toFixed(2)}`;

        // Handle form submission
        const checkoutForm = document.querySelector('.checkout-form');
        checkoutForm.addEventListener('submit', (event) => {
            event.preventDefault(); // Prevent the form from actually submitting

            // --- Form Validation ---
            const requiredFields = checkoutForm.querySelectorAll('[required]');
            let isFormValid = true;

            // Remove previous invalid states
            requiredFields.forEach(field => {
                field.classList.remove('invalid');
            });

            // Check each required field
            requiredFields.forEach(field => {
                if (field.value.trim() === '') {
                    field.classList.add('invalid');
                    isFormValid = false;
                }
            });

            if (!isFormValid) {
                showAlert('Please fill in all highlighted fields.', 'error');
                return; // Stop the submission
            }

            if (cart.length === 0) {
                showAlert('Your cart is empty. Please add items before checking out.', 'error');
                return;
            }

            // Simulate order confirmation
            const orderNumber = Math.floor(Math.random() * 900000) + 100000;
            localStorage.setItem('lastOrderNumber', orderNumber);
            showAlert('Order confirmed! Thank you for your purchase.');
            
            // Clear the cart and redirect to the home page
            localStorage.removeItem('tylaCart');
            updateCartIcon();
            setTimeout(() => window.location.href = 'order-confirmation.html', 1000);
        });
    }

    // --- 7. Order Confirmation Page Logic ---
    const orderNumberElement = document.getElementById('order-number');
    if (orderNumberElement) {
        const lastOrderNumber = localStorage.getItem('lastOrderNumber');
        if (lastOrderNumber) {
            orderNumberElement.textContent = lastOrderNumber;
            // Clean up so it doesn't show again if the page is revisited
            localStorage.removeItem('lastOrderNumber');
        } else {
            // If user lands here directly, show a placeholder
            orderNumberElement.textContent = 'N/A';
        }
    }

/* 
    Note: The cart page content is now fully dynamic and generated from localStorage!
*/
});