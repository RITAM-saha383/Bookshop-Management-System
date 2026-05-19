document.addEventListener('DOMContentLoaded', () => {

    let books = [
        { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "9780743273565", price: 599, stock: 10, cover: "https://covers.openlibrary.org/b/id/7352161-L.jpg" },
        { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "9780061120084", price: 749, stock: 12, cover: "https://covers.openlibrary.org/b/id/8228691-L.jpg" },
        { id: 3, title: "1984", author: "George Orwell", isbn: "9780451524935", price: 899, stock: 8, cover: "https://covers.openlibrary.org/b/id/7222246-L.jpg" },
        { id: 4, title: "Moby Dick", author: "Herman Melville", isbn: "9781503280786", price: 999, stock: 5, cover: "https://covers.openlibrary.org/b/id/8100920-L.jpg" },
        { id: 5, title: "War and Peace", author: "Leo Tolstoy", isbn: "9780199232765", price: 1099, stock: 6, cover: "https://covers.openlibrary.org/b/id/8231854-L.jpg" },
        { id: 6, title: "The Catcher in the Rye", author: "J.D. Salinger", isbn: "9780316769488", price: 699, stock: 7, cover: "https://covers.openlibrary.org/b/id/8231994-L.jpg" }
    ];

    let cart = [];

    const bookList = document.getElementById('book-list');
    const searchBar = document.getElementById('search-bar');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const cartEmptyMsg = document.getElementById('cart-empty-msg');
    const paymentMethod = document.getElementById('payment-method');
    const addBookForm = document.getElementById('add-book-form');

    // Render book list
    function renderBooks() {
        const query = searchBar.value.toLowerCase();
        const filtered = books.filter(b =>
            b.title.toLowerCase().includes(query) ||
            b.author.toLowerCase().includes(query) ||
            b.isbn.includes(query)
        );

        bookList.innerHTML = filtered.length ? "" : "<p class='cart-empty-msg'>No books found.</p>";

        filtered.forEach(book => {
            const disabled = book.stock === 0 ? "disabled" : "";
            const stockClass = book.stock === 0 ? "book-stock out-of-stock" : "book-stock";

            const el = document.createElement('div');
            el.className = 'book-item';
            el.innerHTML = `
                <img src="${book.cover}" class="book-cover">
                <div class="book-info">
                    <div class="book-title">${book.title}</div>
                    <div class="book-author">by ${book.author}</div>
                    <div class="book-isbn">ISBN: ${book.isbn}</div>
                    <div class="book-price">₹${book.price}</div>
                    <div class="${stockClass}">${book.stock > 0 ? book.stock + ' in stock' : 'Out of Stock'}</div>
                </div>
                <button class="btn btn-primary add-to-cart-btn" data-id="${book.id}" ${disabled}>Add</button>
            `;
            bookList.appendChild(el);
        });
    }

    function renderCart() {
        cartItems.innerHTML = "";
        let total = 0;

        if (cart.length === 0) {
            cartEmptyMsg.style.display = 'block';
            checkoutBtn.disabled = true;
        } else {
            cartEmptyMsg.style.display = 'none';
            checkoutBtn.disabled = false;
        }

        cart.forEach(item => {
            total += item.price * item.quantity;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div>
                    <strong>${item.title}</strong><br>
                    ₹${item.price} × ${item.quantity}
                </div>
                <button class="btn btn-danger remove-from-cart-btn" data-id="${item.id}">Remove</button>
            `;
            cartItems.appendChild(div);
        });

        cartTotal.textContent = `₹${total.toFixed(2)}`;
    }

    function addToCart(id) {
        const book = books.find(b => b.id === id);
        if (!book || book.stock === 0) return;

        book.stock--;
        const existing = cart.find(i => i.id === id);
        if (existing) existing.quantity++;
        else cart.push({ id: book.id, title: book.title, price: book.price, quantity: 1 });

        renderBooks();
        renderCart();
    }

    function removeFromCart(id) {
        const idx = cart.findIndex(i => i.id === id);
        if (idx === -1) return;

        const removed = cart.splice(idx, 1)[0];
        const book = books.find(b => b.id === id);
        book.stock += removed.quantity;

        renderBooks();
        renderCart();
    }

    function handleCheckout() {
        const method = paymentMethod.value;
        if (!method) {
            alert("Please select a payment method!");
            return;
        }

        const total = cartTotal.textContent;
        alert(`✅ Payment of ${total} successful via ${method}. Thank you!`);
        cart = [];
        renderCart();
    }

    function addOrUpdateBook(e) {
        e.preventDefault();

        const title = document.getElementById('new-title').value.trim();
        const author = document.getElementById('new-author').value.trim();
        const isbn = document.getElementById('new-isbn').value.trim();
        const price = parseFloat(document.getElementById('new-price').value);
        const stock = parseInt(document.getElementById('new-stock').value);
        const cover = document.getElementById('new-cover').value.trim() || "https://via.placeholder.com/80x120.png?text=No+Cover";

        if (!title || !author || !isbn || price < 500 || stock < 1) {
            alert("⚠️ Please enter valid details (price ≥ 500, stock ≥ 1)");
            return;
        }

        const existing = books.find(b => b.isbn === isbn);

        if (existing) {
            existing.stock += stock;
            alert(`✅ Updated stock for "${existing.title}" (+${stock})`);
        } else {
            books.push({
                id: Date.now(),
                title,
                author,
                isbn,
                price,
                stock,
                cover
            });
            alert(`📘 Added new book: "${title}"`);
        }

        addBookForm.reset();
        renderBooks();
    }

    searchBar.addEventListener('input', renderBooks);
    bookList.addEventListener('click', e => {
        if (e.target.classList.contains('add-to-cart-btn')) {
            addToCart(parseInt(e.target.dataset.id));
        }
    });
    cartItems.addEventListener('click', e => {
        if (e.target.classList.contains('remove-from-cart-btn')) {
            removeFromCart(parseInt(e.target.dataset.id));
        }
    });
    checkoutBtn.addEventListener('click', handleCheckout);
    addBookForm.addEventListener('submit', addOrUpdateBook);

    renderBooks();
    renderCart();
});
