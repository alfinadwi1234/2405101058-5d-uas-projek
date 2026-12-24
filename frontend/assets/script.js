// Data Menu Produk
const defaultMenu = [
    {
        id: 1,
        name: "Nasi Goreng Spesial Dapur Rasa",
        category: "Makanan Utama",
        price: 20000,
        desc: "Nasi goreng lezat lengkap dengan telur, ayam suwir, dan kerupuk.",
        image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 2,
        name: "Ayam Bakar Madu",
        category: "Makanan Utama",
        price: 25000,
        desc: "Ayam bakar pilihan dengan bumbu madu gurih manis khas Dapur Rasa.",
        image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 3,
        name: "Es Teh Manis",
        category: "Minuman",
        price: 5000,
        desc: "Es teh segar manis pas pelepas dahaga.",
        image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 4,
        name: "Jus Alpukat Kocok",
        category: "Minuman",
        price: 12000,
        desc: "Alpukat segar dikocok manis dikombinasikan susu cokelat.",
        image: "alpukat_kocok.jpg"
    },
    {
        id: 5,
        name: "French Fries Gurih",
        category: "Snack",
        price: 10000,
        desc: "Kentang goreng renyah dipadu taburan bumbu balado.",
        image: "https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 6,
        name: "Paket Kenyang (Nasgor + Es Teh)",
        category: "Paket Hemat",
        price: 22000,
        desc: "Kombinasi Nasi Goreng Spesial dan Es Teh Manis yang pas di kantong.",
        image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
    }
];

const menuData = perbaikiFoto(load(KEY.menu, defaultMenu));

// Contoh nama samaran untuk tombol bantu isi cepat
const aliasSuggestions = [
    "Si Paling Lapar",
    "Pejuang Nasi Goreng",
    "Warga Madiun",
    "Pemburu Es Teh",
    "Anonim Rasa",
    "Teman Dapur"
];

// Data awal ulasan (tersimpan di localStorage agar tidak hilang saat refresh)
const defaultReviews = [
    {
        id: 1,
        name: "Pejuang Nasi Goreng",
        isAlias: true,
        rating: 5,
        menu: "Nasi Goreng Spesial Dapur Rasa",
        comment: "Bumbunya nendang dan porsinya bikin kenyang. Pesan lewat web juga langsung rapi.",
        date: "Hari ini"
    },
    {
        id: 2,
        name: "Pemburu Es Teh",
        isAlias: true,
        rating: 4,
        menu: "Paket Kenyang (Nasgor + Es Teh)",
        comment: "Paket hematnya worth it banget buat makan siang. Es tehnya segar!",
        date: "Kemarin"
    }
];

// State Aplikasi
let cart = [];
let currentCategory = "Semua";
let currentSearch = "";
let reviews = loadReviews();
const whatsappAdmin = "6281234567890";

// Inisialisasi Aplikasi saat Dokumen Dimuat
document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("menu-container")) return;
    renderCategories();
    populateReviewMenuOptions();
    renderMenu();
    updateCartUI();
    renderReviews();
});

// Tombol kategori mengikuti data admin
function renderCategories() {
    const names = load(KEY.cat, [...new Set(defaultMenu.map(m => m.category))]);
    const box = document.querySelector(".category-buttons");
    box.innerHTML = "";
    ["Semua", ...names].forEach((name, i) => {
        const b = document.createElement("button");
        b.className = "btn-filter" + (i === 0 ? " active" : "");
        b.textContent = name;
        b.onclick = () => setCategory(name, b);
        box.appendChild(b);
    });
}

// Mengambil jumlah item tertentu di keranjang
function getItemQty(productId) {
    const found = cart.find(item => item.id === productId);
    return found ? found.qty : 0;
}

// Render Menu ke Grid Halaman Utama (dengan kontrol - | angka | +)
function renderMenu() {
    const container = document.getElementById("menu-container");
    container.innerHTML = "";

    const filteredMenu = menuData.filter(item => {
        const matchesCategory = currentCategory === "Semua" || item.category === currentCategory;
        const matchesSearch = item.name.toLowerCase().includes(currentSearch.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filteredMenu.length === 0) {
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #777;">Menu tidak ditemukan.</p>`;
        return;
    }

    filteredMenu.forEach(item => {
        const currentQty = getItemQty(item.id);
        const card = document.createElement("div");
        card.className = "card-item";
        const nama = escapeHTML(item.name);
        card.innerHTML = `
            ${fotoHTML(item, menuData, "card-img")}
            <div class="card-content">
                <span class="card-category">${escapeHTML(item.category)}</span>
                <h3 class="card-title">${nama}</h3>
                <p class="card-desc">${escapeHTML(item.desc)}</p>
                <div class="card-footer">
                    <span class="card-price">Rp ${item.price.toLocaleString("id-ID")}</span>
                    <div class="menu-qty-control" aria-label="Atur jumlah ${nama}">
                        <button type="button" class="btn-menu-qty" onclick="updateQty(${item.id}, -1)" aria-label="Kurangi ${nama}">-</button>
                        <span class="menu-qty-number" id="menu-qty-${item.id}">${currentQty}</span>
                        <button type="button" class="btn-menu-qty" onclick="updateQty(${item.id}, 1)" aria-label="Tambah ${nama}">+</button>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Sinkronisasi angka jumlah pada kartu menu
function syncMenuQtyDisplay(productId) {
    const qtyEl = document.getElementById(`menu-qty-${productId}`);
    if (qtyEl) {
        qtyEl.innerText = getItemQty(productId);
    }
}

// Filter Berdasarkan Kategori
function setCategory(category, button) {
    currentCategory = category;
    document.querySelectorAll(".btn-filter").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    renderMenu();
}

// Filter Berdasarkan Pencarian Teks
function filterMenu() {
    currentSearch = document.getElementById("search-input").value;
    renderMenu();
}

// Ubah Jumlah Item (dipakai oleh tombol - dan + di kartu menu maupun modal keranjang)
function updateQty(productId, amount) {
    let itemInCart = cart.find(item => item.id === productId);

    if (!itemInCart && amount > 0) {
        const product = menuData.find(p => p.id === productId);
        if (product) {
            itemInCart = { ...product, qty: 0 };
            cart.push(itemInCart);
        }
    }

    if (itemInCart) {
        itemInCart.qty += amount;
        if (itemInCart.qty <= 0) {
            cart = cart.filter(item => item.id !== productId);
        }
    }

    syncMenuQtyDisplay(productId);
    updateCartUI();
}

// Update UI Keranjang Belanja (Badge, List Modal, dan Total Price)
function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById("cart-badge").innerText = totalItems;

    const cartItemsContainer = document.getElementById("cart-items");
    cartItemsContainer.innerHTML = "";

    let totalPrice = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p style="text-align: center; color: #888;">Keranjang belanjaan masih kosong.</p>`;
    } else {
        cart.forEach(item => {
            const subtotal = item.price * item.qty;
            totalPrice += subtotal;

            const row = document.createElement("div");
            row.className = "cart-item-row";
            row.innerHTML = `
                <div>
                    <strong>${escapeHTML(item.name)}</strong><br>
                    <small>Rp ${item.price.toLocaleString("id-ID")} x ${item.qty}</small>
                </div>
                <div class="cart-item-qty">
                    <button type="button" class="btn-qty" onclick="updateQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button type="button" class="btn-qty" onclick="updateQty(${item.id}, 1)">+</button>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });
    }

    document.getElementById("cart-total-price").innerText = `Rp ${totalPrice.toLocaleString("id-ID")}`;
}

// Toggle Tampilan Modal Keranjang
function toggleCartModal() {
    const modal = document.getElementById("cart-modal");
    modal.classList.toggle("open");
}

// Handle Form Checkout & Redirect Otomatis ke WhatsApp
function handleCheckout(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Keranjang Anda masih kosong. Silakan pilih menu terlebih dahulu.");
        return;
    }

    const akun = currentUser();
    if (!akun) {
        alert("Silakan masuk atau daftar dulu sebelum memesan.");
        toggleCartModal();
        bukaAkun();
        return;
    }

    const name = document.getElementById("buyer-name").value.trim();
    const phone = document.getElementById("buyer-phone").value.trim();
    const address = document.getElementById("buyer-address").value.trim();
    const notes = document.getElementById("buyer-notes").value.trim();

    let message = `*PESANAN BARU - DAPUR RASA*\n\n`;
    message += `*Data Pemesan:*\n`;
    message += `• Nama: ${name}\n`;
    message += `• No. HP: ${phone}\n`;
    message += `• Alamat: ${address}\n`;
    if (notes) message += `• Catatan: ${notes}\n`;

    message += `\n*Rincian Pesanan:*\n`;
    let totalPrice = 0;
    cart.forEach(item => {
        const subtotal = item.price * item.qty;
        totalPrice += subtotal;
        message += `• ${item.name} x${item.qty} = Rp ${subtotal.toLocaleString("id-ID")}\n`;
    });

    message += `\n*Total Biaya:* Rp ${totalPrice.toLocaleString("id-ID")}\n\n`;
    message += `Mohon segera diproses ya, terima kasih!`;

    // Catat pesanan untuk halaman admin
    const orders = load(KEY.order, []);
    orders.unshift({
        id: Date.now(), user: akun.phone, name, phone, address, notes, total: totalPrice, status: "Baru",
        items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price }))
    });
    save(KEY.order, orders);

    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${whatsappAdmin}?text=${encodedMessage}`;

    window.open(whatsappURL, "_blank");
}

/* =========================================
   FITUR ULASAN PELANGGAN (DENGAN NAMA SAMARAN)
   ========================================= */

function loadReviews() {
    try {
        const saved = localStorage.getItem("dapurRasaReviews");
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch (err) {
        console.error("Gagal memuat ulasan:", err);
    }
    return [...defaultReviews];
}

function saveReviews() {
    try {
        localStorage.setItem("dapurRasaReviews", JSON.stringify(reviews));
    } catch (err) {
        console.error("Gagal menyimpan ulasan:", err);
    }
}

function populateReviewMenuOptions() {
    const selectMenu = document.getElementById("review-menu");
    menuData.forEach(item => {
        const option = document.createElement("option");
        option.value = item.name;
        option.textContent = item.name;
        selectMenu.appendChild(option);
    });
}

// Isi otomatis contoh nama samaran jika checkbox dicentang
function toggleAliasPreset() {
    const checkbox = document.getElementById("use-alias-hint");
    const nameInput = document.getElementById("reviewer-name");

    if (checkbox.checked) {
        const randomAlias = aliasSuggestions[Math.floor(Math.random() * aliasSuggestions.length)];
        nameInput.value = randomAlias;
    } else if (aliasSuggestions.includes(nameInput.value)) {
        nameInput.value = "";
    }
}

// Tambah ulasan baru
function handleAddReview(event) {
    event.preventDefault();

    const nameInput = document.getElementById("reviewer-name").value.trim();
    const rating = parseInt(document.getElementById("review-rating").value, 10);
    const menu = document.getElementById("review-menu").value;
    const comment = document.getElementById("review-comment").value.trim();
    const isAlias = document.getElementById("use-alias-hint").checked;

    if (!nameInput || !comment) return;

    const nowText = new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    const newReview = {
        id: Date.now(),
        name: nameInput,
        isAlias: isAlias,
        rating: rating,
        menu: menu,
        comment: comment,
        date: nowText
    };

    reviews.unshift(newReview);
    saveReviews();
    renderReviews();

    document.getElementById("review-form").reset();
}

function renderStars(count) {
    const fullStar = "★".repeat(count);
    const emptyStar = "☆".repeat(5 - count);
    return `${fullStar}${emptyStar}`;
}

function renderReviews() {
    const listContainer = document.getElementById("reviews-list");
    const summaryContainer = document.getElementById("rating-summary");

    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : "0.0";

    summaryContainer.innerHTML = `
        <strong>★ ${avgRating}</strong> / 5.0 (${reviews.length} ulasan)
    `;

    listContainer.innerHTML = "";

    if (reviews.length === 0) {
        listContainer.innerHTML = `<p style="color: #777;">Belum ada ulasan. Jadilah yang pertama mengulas!</p>`;
        return;
    }

    reviews.forEach(rev => {
        const card = document.createElement("div");
        card.className = "review-card";
        card.innerHTML = `
            <div class="review-top">
                <div class="reviewer-identity">
                    <span class="reviewer-name">${escapeHTML(rev.name)}</span>
                    ${rev.isAlias ? `<span class="alias-tag">Nama Samaran</span>` : ""}
                    <span class="menu-tag">${escapeHTML(rev.menu)}</span>
                </div>
                <span class="review-stars">${renderStars(rev.rating)}</span>
            </div>
            <p class="review-comment">${escapeHTML(rev.comment)}</p>
            <span class="review-date">${escapeHTML(rev.date)}</span>
        `;
        listContainer.appendChild(card);
    });
}
