// Data menu & ulasan sekarang diambil dari database lewat api.php
let menuData = [];
let reviews = [];

// Contoh nama samaran untuk tombol bantu isi cepat
const aliasSuggestions = [
    "Si Paling Lapar",
    "Pejuang Nasi Goreng",
    "Warga Madiun",
    "Pemburu Es Teh",
    "Anonim Rasa",
    "Teman Dapur"
];

// State Aplikasi
let cart = [];
let currentCategory = "Semua";
let currentSearch = "";
const whatsappAdmin = "6281234567890"; // Ganti dengan nomor WA admin Dapur Rasa (format 62)

// Komunikasi dengan api.php
async function api(aksi, data) {
    const options = data
        ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }
        : {};
    const response = await fetch(`api.php?aksi=${aksi}`, options);
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Gagal menghubungi server");
    return result;
}

// Inisialisasi Aplikasi saat Dokumen Dimuat
document.addEventListener("DOMContentLoaded", () => {
    updateCartUI();
    loadMenu();
    loadReviews();
});

async function loadMenu() {
    try {
        const rows = await api("menu");
        menuData = rows.map(m => ({ ...m, id: Number(m.id), price: Number(m.price) }));
        populateReviewMenuOptions();
        renderMenu();
    } catch (err) {
        console.error("Gagal memuat menu:", err);
        document.getElementById("menu-container").innerHTML =
            `<p style="grid-column: 1/-1; text-align: center; color: #777;">Menu gagal dimuat. Silakan muat ulang halaman.</p>`;
    }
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
        const name = escapeHTML(item.name);
        const card = document.createElement("div");
        card.className = "card-item";
        card.innerHTML = `
            <img src="${escapeHTML(item.image || "")}" alt="${name}" class="card-img">
            <div class="card-content">
                <span class="card-category">${escapeHTML(item.category)}</span>
                <h3 class="card-title">${name}</h3>
                <p class="card-desc">${escapeHTML(item.desc || "")}</p>
                <div class="card-footer">
                    <span class="card-price">Rp ${item.price.toLocaleString("id-ID")}</span>
                    <div class="menu-qty-control" aria-label="Atur jumlah ${name}">
                        <button type="button" class="btn-menu-qty" onclick="updateQty(${item.id}, -1)" aria-label="Kurangi ${name}">-</button>
                        <span class="menu-qty-number" id="menu-qty-${item.id}">${getItemQty(item.id)}</span>
                        <button type="button" class="btn-menu-qty" onclick="updateQty(${item.id}, 1)" aria-label="Tambah ${name}">+</button>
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
            totalPrice += item.price * item.qty;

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

// Simpan pesanan ke database, lalu buka WhatsApp
async function handleCheckout(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Keranjang Anda masih kosong. Silakan pilih menu terlebih dahulu.");
        return;
    }

    const name = document.getElementById("buyer-name").value.trim();
    const phone = document.getElementById("buyer-phone").value.trim();
    const address = document.getElementById("buyer-address").value.trim();
    const notes = document.getElementById("buyer-notes").value.trim();
    const items = cart.map(item => ({ ...item }));
    const button = event.target.querySelector("button[type=submit]");

    // Tab dibuka saat klik agar tidak diblokir popup blocker
    const waTab = window.open("", "_blank");
    button.disabled = true;

    try {
        const order = await api("pesan", {
            nama: name,
            whatsapp: phone,
            alamat: address,
            catatan: notes,
            items: items.map(item => ({ menu_id: item.id, jumlah: item.qty }))
        });

        let message = `*PESANAN BARU - DAPUR RASA*\n`;
        message += `No. Pesanan: #${order.pesanan_id}\n\n`;
        message += `*Data Pemesan:*\n`;
        message += `• Nama: ${name}\n`;
        message += `• No. HP: ${phone}\n`;
        message += `• Alamat: ${address}\n`;
        if (notes) message += `• Catatan: ${notes}\n`;

        message += `\n*Rincian Pesanan:*\n`;
        items.forEach(item => {
            message += `• ${item.name} x${item.qty} = Rp ${(item.price * item.qty).toLocaleString("id-ID")}\n`;
        });

        message += `\n*Total Biaya:* Rp ${Number(order.total).toLocaleString("id-ID")}\n\n`;
        message += `Mohon segera diproses ya, terima kasih!`;

        const whatsappURL = `https://wa.me/${whatsappAdmin}?text=${encodeURIComponent(message)}`;
        if (waTab) waTab.location.href = whatsappURL;
        else window.location.href = whatsappURL;

        // Kosongkan keranjang agar pesanan tidak tersimpan dua kali
        cart = [];
        updateCartUI();
        renderMenu();
    } catch (err) {
        if (waTab) waTab.close();
        alert("Pesanan gagal disimpan: " + err.message);
    } finally {
        button.disabled = false;
    }
}

/* =========================================
   FITUR ULASAN PELANGGAN (DENGAN NAMA SAMARAN)
   ========================================= */

async function loadReviews() {
    try {
        const rows = await api("ulasan");
        reviews = rows.map(r => ({
            ...r,
            rating: Number(r.rating),
            isAlias: Number(r.isAlias) === 1,
            date: new Date(r.date.replace(" ", "T")).toLocaleDateString("id-ID", {
                day: "numeric", month: "short", year: "numeric"
            })
        }));
        renderReviews();
    } catch (err) {
        console.error("Gagal memuat ulasan:", err);
    }
}

function populateReviewMenuOptions() {
    const selectMenu = document.getElementById("review-menu");
    menuData.forEach(item => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.name;
        selectMenu.appendChild(option);
    });
}

// Isi otomatis contoh nama samaran jika checkbox dicentang
function toggleAliasPreset() {
    const checkbox = document.getElementById("use-alias-hint");
    const nameInput = document.getElementById("reviewer-name");

    if (checkbox.checked) {
        nameInput.value = aliasSuggestions[Math.floor(Math.random() * aliasSuggestions.length)];
    } else if (aliasSuggestions.includes(nameInput.value)) {
        nameInput.value = "";
    }
}

// Tambah ulasan baru
async function handleAddReview(event) {
    event.preventDefault();

    const name = document.getElementById("reviewer-name").value.trim();
    const comment = document.getElementById("review-comment").value.trim();
    if (!name || !comment) return;

    const button = event.target.querySelector("button[type=submit]");
    button.disabled = true;

    try {
        await api("tambah_ulasan", {
            nama: name,
            samaran: document.getElementById("use-alias-hint").checked,
            rating: Number(document.getElementById("review-rating").value),
            menu_id: Number(document.getElementById("review-menu").value) || null,
            komentar: comment
        });
        document.getElementById("review-form").reset();
        await loadReviews();
    } catch (err) {
        alert("Ulasan gagal dikirim: " + err.message);
    } finally {
        button.disabled = false;
    }
}

function renderStars(count) {
    return "★".repeat(count) + "☆".repeat(5 - count);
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

// Cegah injeksi HTML pada input pengguna
function escapeHTML(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
