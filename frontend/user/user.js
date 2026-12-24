// Akun pelanggan (versi demo, disimpan di localStorage)
const USERS = "dapurRasaPengguna", SESI = "dapurRasaSesi";
const el = id => document.getElementById(id);

function currentUser() {
    let phone = null;
    try { phone = localStorage.getItem(SESI); } catch (e) {}
    return load(USERS, []).find(u => u.phone === phone) || null;
}

async function acak(teks) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(teks));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}

document.querySelector(".nav-container").insertAdjacentHTML("beforeend",
    `<button type="button" class="akun-btn" id="akun-btn"></button>`);
document.body.insertAdjacentHTML("beforeend", `
<div class="modal-overlay" id="akun-modal"><div class="modal-content">
    <div class="modal-header"><h3 id="akun-judul"></h3><span class="close-btn" id="akun-tutup">&times;</span></div>
    <form id="akun-form">
        <div class="form-group"><label for="u-name">Nama (diisi saat daftar)</label><input id="u-name"></div>
        <div class="form-group"><label for="u-phone">Nomor WhatsApp</label><input type="tel" id="u-phone" required></div>
        <div class="form-group"><label for="u-pass">Kata sandi (min. 6 karakter)</label><input type="password" id="u-pass" minlength="6" required></div>
        <button class="btn-submit-review" value="masuk">Masuk</button>
        <button class="akun-link" value="daftar">Daftar akun baru</button>
    </form>
    <div id="akun-isi"></div>
</div></div>`);

function tampilAkun() {
    const u = currentUser();
    el("akun-btn").textContent = u ? u.name.split(" ")[0] : "Masuk";
    el("akun-judul").textContent = u ? "Pesanan Saya" : "Akun Pelanggan";
    el("akun-form").hidden = !!u;
    el("akun-isi").innerHTML = "";
    if (!u) return;
    const punya = load(KEY.order, []).filter(o => o.user === u.phone);
    el("akun-isi").innerHTML = (punya.map(o => `
        <div class="cart-item-row">
            <div><small>${new Date(o.id).toLocaleString("id-ID")}</small><br>
            ${o.items.map(i => `${escapeHTML(i.name)} x${i.qty}`).join(", ")}<br>
            <strong>Rp ${o.total.toLocaleString("id-ID")}</strong></div>
            <span class="alias-tag">${escapeHTML(o.status)}</span>
        </div>`).join("") || "<p>Belum ada pesanan.</p>")
        + `<button type="button" class="akun-link" id="keluar">Keluar</button>`;
    el("keluar").onclick = () => { localStorage.removeItem(SESI); el("checkout-form").reset(); tampilAkun(); };
    el("buyer-name").value = u.name;
    el("buyer-phone").value = u.phone;
}

function bukaAkun() { tampilAkun(); el("akun-modal").classList.add("open"); }
el("akun-btn").onclick = bukaAkun;
el("akun-tutup").onclick = () => el("akun-modal").classList.remove("open");

el("akun-form").onsubmit = async e => {
    e.preventDefault();
    const daftar = e.submitter && e.submitter.value === "daftar";
    const name = el("u-name").value.trim(), phone = el("u-phone").value.trim();
    const hash = await acak(el("u-pass").value);
    const users = load(USERS, []);
    const ada = users.find(u => u.phone === phone);
    if (daftar) {
        if (!name) return alert("Isi nama untuk mendaftar.");
        if (ada) return alert("Nomor ini sudah terdaftar. Silakan masuk.");
        if (!save(USERS, [...users, { name, phone, hash }])) return;
    } else if (!ada || ada.hash !== hash) {
        return alert("Nomor atau kata sandi salah.");
    }
    localStorage.setItem(SESI, phone);
    e.target.reset();
    tampilAkun();
};
tampilAkun();
