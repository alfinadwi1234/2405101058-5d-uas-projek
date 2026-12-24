const PASSWORD = "admin123"; // ganti sesuai keinginan
const STATUS = ["Baru", "Diproses", "Selesai", "Dibatalkan"];
const $ = id => document.getElementById(id);
const rp = n => "Rp " + Number(n).toLocaleString("id-ID");

let menu = perbaikiFoto(load(KEY.menu, defaultMenu));
let cats = load(KEY.cat, [...new Set(defaultMenu.map(m => m.category))]);

$("login").onsubmit = e => {
    e.preventDefault();
    if ($("pass").value !== PASSWORD) return alert("Kata sandi salah. Coba lagi.");
    $("login").hidden = true;
    $("app").hidden = false;
    render();
};

document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
    document.querySelectorAll("[data-tab]").forEach(x => {
        x.classList.toggle("active", x === b);
        $(x.dataset.tab).hidden = x !== b;
    });
});

function render() {
    const orders = load(KEY.order, []);
    const baru = orders.filter(o => o.status === "Baru").length;
    const omzet = orders.filter(o => o.status === "Selesai").reduce((t, o) => t + o.total, 0);
    $("stats").innerHTML = [["Pesanan baru", baru], ["Penjualan selesai", rp(omzet)], ["Jumlah menu", menu.length]]
        .map(([l, v]) => `<div class="stat"><strong>${v}</strong><span>${l}</span></div>`).join("");
    $("orders").innerHTML = orders.map(o => `
        <div class="row">
            <div class="grow">
                <strong>${escapeHTML(o.name)}</strong> (${escapeHTML(o.phone)})<br>
                <small>${new Date(o.id).toLocaleString("id-ID")}</small>
                <div class="pre">${o.items.map(i => `${escapeHTML(i.name)} x${i.qty}`).join("\n")}</div>
                <small>${escapeHTML(o.address)}${o.notes ? ". Catatan: " + escapeHTML(o.notes) : ""}</small>
            </div>
            <strong>${rp(o.total)}</strong>
            <select class="btn" aria-label="Status pesanan" onchange="setStatus(${o.id}, this.value)">
                ${STATUS.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
            <button class="btn del" onclick="delOrder(${o.id})">Hapus</button>
        </div>`).join("") || "Belum ada pesanan. Pesanan dari toko di browser ini akan muncul di sini.";

    $("m-cat").innerHTML = cats.map(c => `<option>${escapeHTML(c)}</option>`).join("");

    $("menu-list").innerHTML = menu.map(m => `
        <div class="row">
            ${fotoHTML(m, menu, "thumb")}
            <div class="grow"><strong>${escapeHTML(m.name)}</strong><br><small>${escapeHTML(m.category)}, ${rp(m.price)}</small></div>
            <button class="btn" onclick="editMenu(${m.id})">Ubah</button>
            <button class="btn del" onclick="delMenu(${m.id})">Hapus</button>
        </div>`).join("") || "Belum ada menu. Isi formulir di atas untuk menambahkan.";

    $("cat-list").innerHTML = cats.map((c, i) => `
        <div class="row">
            <span class="grow">${escapeHTML(c)}</span>
            <input class="btn" id="cat-${i}" value="${escapeHTML(c)}" aria-label="Nama kategori">
            <button class="btn" onclick="renameCat(${i})">Simpan nama baru</button>
            <button class="btn del" onclick="delCat(${i})">Hapus</button>
        </div>`).join("");
}

function setStatus(id, status) {
    save(KEY.order, load(KEY.order, []).map(o => o.id === id ? { ...o, status } : o));
}
function delOrder(id) {
    if (!confirm("Hapus pesanan ini?")) return;
    save(KEY.order, load(KEY.order, []).filter(o => o.id !== id));
    render();
}

$("menu-form").onsubmit = e => {
    e.preventDefault();
    const id = Number($("m-id").value) || Date.now();
    const item = {
        id, name: $("m-name").value.trim(), category: $("m-cat").value,
        price: Number($("m-price").value), desc: $("m-desc").value.trim(), image: $("m-img").value.trim()
    };
    menu = menu.some(m => m.id === id) ? menu.map(m => m.id === id ? item : m) : [...menu, item];
    save(KEY.menu, menu);
    e.target.reset();
    render();
};
$("menu-form").onreset = () => { $("m-id").value = ""; };

function editMenu(id) {
    const m = menu.find(x => x.id === id);
    const fields = { id: m.id, name: m.name, cat: m.category, price: m.price, desc: m.desc, img: m.image };
    Object.entries(fields).forEach(([k, v]) => $("m-" + k).value = v);
    $("menu-form").scrollIntoView();
}
function delMenu(id) {
    if (!confirm("Hapus menu ini?")) return;
    menu = menu.filter(m => m.id !== id);
    save(KEY.menu, menu);
    render();
}

function saveCats() { save(KEY.cat, cats); save(KEY.menu, menu); render(); }
function taken(name) {
    return name === "Semua" || cats.includes(name);
}
$("cat-form").onsubmit = e => {
    e.preventDefault();
    const name = $("c-name").value.trim();
    if (!name || taken(name)) return alert("Nama kategori kosong atau sudah dipakai.");
    cats.push(name);
    e.target.reset();
    saveCats();
};
function renameCat(i) {
    const name = $("cat-" + i).value.trim();
    if (!name || taken(name)) return alert("Ketik nama baru yang belum dipakai.");
    menu = menu.map(m => m.category === cats[i] ? { ...m, category: name } : m);
    cats[i] = name;
    saveCats();
}
function delCat(i) {
    if (menu.some(m => m.category === cats[i])) return alert("Pindahkan atau hapus dulu menu di kategori ini.");
    if (!confirm("Hapus kategori ini?")) return;
    cats.splice(i, 1);
    saveCats();
}

// Segarkan daftar pesanan bila toko di tab lain menyimpan pesanan
window.addEventListener("storage", () => { if (!$("app").hidden) render(); });

// Unggah foto dari perangkat, diperkecil agar muat di penyimpanan browser
$("m-file").onchange = async e => {
    if (!e.target.files[0]) return;
    const bmp = await createImageBitmap(e.target.files[0]);
    const k = Math.min(1, 500 / bmp.width);
    const c = document.createElement("canvas");
    c.width = bmp.width * k; c.height = bmp.height * k;
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    $("m-img").value = c.toDataURL("image/jpeg", 0.8);
};
