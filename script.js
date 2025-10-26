let cart = [];

async function loadProducts() {
    try {
        const activeCategory = document.querySelector('.nav-btn.active').getAttribute('href').replace('#', '');
        const priceFrom = document.getElementById('priceFrom').value;
        const priceTo = document.getElementById('priceTo').value;
        
        const params = new URLSearchParams();
        if (activeCategory !== 'all') params.append('category', activeCategory);
        if (priceFrom) params.append('minPrice', priceFrom);
        if (priceTo) params.append('maxPrice', priceTo);
        
        const response = await fetch(`/api/products?${params}`);
        const products = await response.json();
        
        displayProducts(products);
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        filterProductsStatic();
    }
}

function displayProducts(products) {
    const productsGrid = document.querySelector('.products-grid');
    const productsCount = document.getElementById('products-count');

    productsGrid.innerHTML = '';

    if (products.length === 0) {
        productsGrid.innerHTML = '<p class="no-products">Товары не найдены</p>';
        productsCount.textContent = '0 товаров';
        return;
    }

    products.forEach(product => {
        const productElement = document.createElement('div');
        productElement.className = 'product';
        productElement.dataset.category = product.category;
        productElement.dataset.price = product.price;
        productElement.innerHTML = `
            <img src="${product.image_url}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p class="product-description">${product.description || ''}</p>
            <div class="price">${product.price} ₽</div>
            <button class="add-to-cart" onclick="addToCart(this, ${product.id}, '${product.name.replace(/'/g, "\\'")}', ${product.price}, '${product.image_url}')">В корзину</button>
        `;
        productsGrid.appendChild(productElement);
    });

    productsCount.textContent = `${products.length} товаров`;

    const activeCategory = document.querySelector('.nav-btn.active').getAttribute('href').replace('#', '');
    document.getElementById('current-category').textContent =
        activeCategory === 'all' ? 'Все товары' : activeCategory;
}

function filterProductsStatic() {
    const activeCategory = document.querySelector('.nav-btn.active').getAttribute('href').replace('#', '');
    const priceFrom = parseInt(document.getElementById('priceFrom').value) || 0;
    const priceTo = parseInt(document.getElementById('priceTo').value) || 999999;

    const products = document.querySelectorAll('.product');
    let visibleCount = 0;

    products.forEach(product => {
        const category = product.dataset.category;
        const price = parseInt(product.dataset.price);

        const categoryMatch = activeCategory === 'all' || category === activeCategory;
        const priceMatch = price >= priceFrom && price <= priceTo;

        if (categoryMatch && priceMatch) {
            product.classList.remove('hidden');
            visibleCount++;
        } else {
            product.classList.add('hidden');
        }
    });

    document.getElementById('products-count').textContent = `${visibleCount} товаров`;
    document.getElementById('current-category').textContent =
        activeCategory === 'all' ? 'Все товары' : activeCategory;
}


function addToCart(button, productId, productName, productPrice, productImage) {
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
    }

    updateCart();

    button.textContent = 'Добавлено!';
    button.style.background = '#ff9800';
    setTimeout(() => {
        button.textContent = 'В корзину';
        button.style.background = '';
    }, 2000);
}


function updateCart() {
    const cartCount = document.querySelector('.cart-count');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price} ₽ × ${item.quantity}</div>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
            </div>
        `).join('');
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total;
}


function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}


function toggleCart() {
    document.getElementById('cartModal').classList.toggle('active');
}


async function checkout() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const phone = document.getElementById('phone').value;

    if (!firstName || !lastName || !phone) {
        alert('Пожалуйста, заполните все контактные данные');
        return;
    }

    if (cart.length === 0) {
        alert('Корзина пуста');
        return;
    }

    try {
        const orderData = {
            customer_name: `${firstName} ${lastName}`,
            customer_phone: phone,
            items: cart.map(item => ({
                id: item.id,
                quantity: item.quantity,
                price: item.price
            })),
            total_amount: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
        };

        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (result.success) {
            alert(`Заказ оформлен! Номер вашего заказа: ${result.orderId}`);
            cart = [];
            updateCart();
            toggleCart();

            document.getElementById('firstName').value = '';
            document.getElementById('lastName').value = '';
            document.getElementById('phone').value = '';
        } else {
            alert('Ошибка при оформлении заказа');
        }
    } catch (error) {
        console.error('Ошибка оформления заказа:', error);
        alert('Ошибка при оформлении заказа');
    }
}


document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        loadProducts();
    });
});

function applyPriceFilter() {
    loadProducts();
}

function resetFilters() {
    document.getElementById('priceFrom').value = '';
    document.getElementById('priceTo').value = '';
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.nav-btn[href="#all"]').classList.add('active');
    loadProducts();
}


document.addEventListener('DOMContentLoaded', loadProducts);