Dapur Rasa: Web Order Makanan dan Minuman
Identitas Mahasiswa
Nama Lengkap: ALFINA DWI R.
NIM: 2405101058
Kelas: 5D
Program Studi: TEKNIK INFORMATIKA
Mata Kuliah
Mata Kuliah: Web Dasar
Tahun Akademik: 2024
Deskripsi Aplikasi :Dapur Rasa adalah aplikasi web pemesanan makanan dan minuman. 
Pelanggan dapat memilih menu dan mengirim pesanan lewat WhatsApp. Admin dapat mengelola menu, kategori, dan pesanan.

Teknologi
HTML5, CSS3, JavaScript
localStorage (penyimpanan data di browser)
Google Fonts (Poppins) dan Font Awesome
Fitur

Pelanggan

Daftar, masuk, dan keluar akun
Cari dan filter menu
Keranjang belanja dan pemesanan lewat WhatsApp
Riwayat dan status pesanan
Ulasan pelanggan

Admin

Dashboard ringkasan
Tambah, ubah, dan hapus menu
Kelola kategori
Kelola status pesanan
Struktur Folder
├── frontend/
│   ├── user/       (index.html, user.js)
│   ├── admin/      (index.html, admin.js, admin.css)
│   └── assets/     (data.js, script.js, style.css)
├── screenshots/
├── README.md
└── .gitignore
Instalasi dan Konfigurasi
Unduh atau clone repository ini.
Buka foldernya dengan Visual Studio Code.
Pasang ekstensi Live Server.
Untuk mengganti nomor WhatsApp admin, ubah whatsappAdmin di frontend/assets/script.js.
Menjalankan Aplikasi
Klik kanan frontend/user/index.html, lalu pilih Open with Live Server.
Halaman admin: buka frontend/admin/index.html di browser yang sama.
Kata sandi admin (demo): admin123
Konfigurasi dan Import Database

Versi ini belum menggunakan database. Data disimpan di localStorage browser, sehingga tidak ada file yang perlu diimpor.

Screenshot Hasil Implementasi
Berada di folder screenshots/:
01-dashboard.png
02-halaman-data.png
03-tambah-data.png
04-edit-data.png
05-hasil-implementasi.png
