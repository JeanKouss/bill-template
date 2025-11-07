// App State
const app = {
    currentPage: 'selling',
    cart: {},
    products: [
        { id: 1, name: 'T-Shirt Blanc', category: 'clothing', price: 1000, stock: 50 },
        { id: 2, name: 'Jean Bleu', category: 'clothing', price: 3500, stock: 30 },
        { id: 3, name: 'Casquette', category: 'clothing', price: 1500, stock: 25 },
        { id: 4, name: 'Chaussures Sport', category: 'clothing', price: 5000, stock: 15 },
        { id: 5, name: 'Écouteurs', category: 'electronics', price: 2500, stock: 40 },
        { id: 6, name: 'Chargeur USB', category: 'electronics', price: 1200, stock: 60 },
    ],
    filteredProducts: [],
    editingProduct: null,

    init() {
        this.filteredProducts = [...this.products];
        this.renderProducts();
        this.renderProductList();
    },

    switchPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

        document.getElementById(`${page}-page`).classList.add('active');
        event.currentTarget.classList.add('active');

        this.currentPage = page;
    },

    filterByCategory(category) {
        this.filteredProducts = this.products.filter(p => p.category === category);
        this.renderProducts();
    },

    renderProducts() {
        const grid = document.getElementById('products-grid');
        grid.innerHTML = this.filteredProducts.map(product => `
                    <div class="product-card">
                        <div class="product-image"></div>
                        <div class="product-info">
                            <div class="product-name">${product.name}</div>
                            <div class="product-footer">
                                <div class="product-price">${product.price} XOF</div>
                                ${this.cart[product.id] ? `
                                    <div class="quantity-controls">
                                        <button class="quantity-btn" onclick="app.updateCart(${product.id}, -1)">−</button>
                                        <span class="quantity-value">${this.cart[product.id]}</span>
                                        <button class="quantity-btn" onclick="app.updateCart(${product.id}, 1)">+</button>
                                    </div>
                                ` : `
                                    <button class="quantity-btn" onclick="app.updateCart(${product.id}, 1)">+</button>
                                `}
                            </div>
                        </div>
                    </div>
                `).join('');
    },

    updateCart(productId, change) {
        if (!this.cart[productId]) {
            this.cart[productId] = 0;
        }

        this.cart[productId] += change;

        if (this.cart[productId] <= 0) {
            delete this.cart[productId];
        }

        this.renderProducts();
        this.updateCartSummary();
    },

    updateCartSummary() {
        const cartCount = Object.values(this.cart).reduce((sum, qty) => sum + qty, 0);
        const cartTotal = Object.entries(this.cart).reduce((sum, [id, qty]) => {
            const product = this.products.find(p => p.id === parseInt(id));
            return sum + (product.price * qty);
        }, 0);

        const summary = document.getElementById('cart-summary');
        if (cartCount > 0) {
            summary.style.display = 'flex';
            document.getElementById('cart-count').textContent = cartCount;
            document.getElementById('cart-total').textContent = cartTotal.toLocaleString();
        } else {
            summary.style.display = 'none';
        }
    },

    openCheckout() {
        const modal = document.getElementById('checkout-modal');
        const itemsList = document.getElementById('cart-items-list');

        let total = 0;
        itemsList.innerHTML = Object.entries(this.cart).map(([id, qty]) => {
            const product = this.products.find(p => p.id === parseInt(id));
            const subtotal = product.price * qty;
            total += subtotal;

            return `
                        <div class="cart-item">
                            <div class="cart-item-info">
                                <div class="cart-item-name">${product.name}</div>
                                <div class="cart-item-details">${qty} × ${product.price} XOF</div>
                            </div>
                            <div class="cart-item-price">${subtotal.toLocaleString()} XOF</div>
                        </div>
                    `;
        }).join('');

        document.getElementById('modal-total').textContent = `${total.toLocaleString()} XOF`;
        modal.classList.add('active');
    },

    closeCheckout() {
        document.getElementById('checkout-modal').classList.remove('active');
    },

    completeOrder() {
        alert('Commande validée ! Impression du reçu...');
        this.cart = {};
        this.updateCartSummary();
        this.renderProducts();
        this.closeCheckout();
    },

    searchProducts(query) {
        const filtered = this.products.filter(p =>
            p.name.toLowerCase().includes(query.toLowerCase())
        );
        this.renderProductList(filtered);
    },

    renderProductList(products = this.products) {
        const list = document.getElementById('product-list');
        list.innerHTML = products.map(product => `
                    <div class="product-item">
                        <div class="product-item-image"></div>
                        <div class="product-item-details">
                            <div class="product-item-name">${product.name}</div>
                            <div class="product-item-category">${this.getCategoryName(product.category)}</div>
                            <div class="product-item-price">${product.price} XOF</div>
                        </div>
                        <div class="product-item-actions">
                            <button class="icon-btn" onclick="app.editProduct(${product.id})">✏️</button>
                            <button class="icon-btn" onclick="app.deleteProduct(${product.id})">🗑️</button>
                        </div>
                    </div>
                `).join('');
    },

    getCategoryName(category) {
        const names = {
            'clothing': 'Vêtements',
            'electronics': 'Électronique',
            'food': 'Alimentation'
        };
        return names[category] || category;
    },

    openAddProduct() {
        this.editingProduct = null;
        document.getElementById('product-modal-title').textContent = 'Ajouter un produit';
        document.getElementById('product-form').reset();
        document.getElementById('product-modal').classList.add('active');
    },

    editProduct(id) {
        const product = this.products.find(p => p.id === id);
        if (!product) return;

        this.editingProduct = product;
        document.getElementById('product-modal-title').textContent = 'Modifier le produit';
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-category').value = product.category;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-stock').value = product.stock;
        document.getElementById('product-modal').classList.add('active');
    },

    closeProductModal() {
        document.getElementById('product-modal').classList.remove('active');
        this.editingProduct = null;
    },

    saveProduct(event) {
        event.preventDefault();

        const name = document.getElementById('product-name').value;
        const category = document.getElementById('product-category').value;
        const price = parseInt(document.getElementById('product-price').value);
        const stock = parseInt(document.getElementById('product-stock').value);

        if (this.editingProduct) {
            // Update existing product
            this.editingProduct.name = name;
            this.editingProduct.category = category;
            this.editingProduct.price = price;
            this.editingProduct.stock = stock;
        } else {
            // Add new product
            const newId = Math.max(...this.products.map(p => p.id), 0) + 1;
            this.products.push({
                id: newId,
                name,
                category,
                price,
                stock
            });
        }

        this.filteredProducts = [...this.products];
        this.renderProducts();
        this.renderProductList();
        this.closeProductModal();
    },

    deleteProduct(id) {
        if (confirm('Voulez-vous vraiment supprimer ce produit ?')) {
            this.products = this.products.filter(p => p.id !== id);
            this.filteredProducts = [...this.products];
            this.renderProducts();
            this.renderProductList();
        }
    }
};

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});