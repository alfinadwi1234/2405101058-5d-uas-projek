<?php
header('Content-Type: application/json; charset=utf-8');

function kirim($data, $kode = 200) {
    http_response_code($kode);
    echo json_encode($data);
    exit;
}

try {
    require 'koneksi.php';
    $aksi  = $_GET['aksi'] ?? '';
    $post  = $_SERVER['REQUEST_METHOD'] === 'POST';
    $input = json_decode(file_get_contents('php://input'), true) ?: [];

    // api.php?aksi=menu
    if ($aksi === 'menu') {
        kirim($db->query("SELECT m.id, m.nama AS name, m.deskripsi AS `desc`, m.harga AS price, m.gambar AS image, k.nama AS category
                          FROM menu m JOIN kategori k ON k.id = m.kategori_id
                          WHERE m.tersedia = 1 ORDER BY m.id")->fetch_all(MYSQLI_ASSOC));
    }

    // api.php?aksi=ulasan
    if ($aksi === 'ulasan') {
        kirim($db->query("SELECT u.id, u.nama AS name, u.samaran AS isAlias, u.rating, u.komentar AS comment, u.dibuat_pada AS date,
                                 COALESCE(m.nama, 'Umum / Semua Menu') AS menu
                          FROM ulasan u LEFT JOIN menu m ON m.id = u.menu_id
                          ORDER BY u.id DESC")->fetch_all(MYSQLI_ASSOC));
    }

    // POST api.php?aksi=tambah_ulasan  {nama, samaran, rating, menu_id, komentar}
    if ($aksi === 'tambah_ulasan' && $post) {
        $nama     = trim($input['nama'] ?? '');
        $komentar = trim($input['komentar'] ?? '');
        $rating   = (int)($input['rating'] ?? 0);
        $menuId   = (int)($input['menu_id'] ?? 0) ?: null;
        $samaran  = empty($input['samaran']) ? 0 : 1;
        if ($nama === '' || $komentar === '' || $rating < 1 || $rating > 5) {
            kirim(['error' => 'Data ulasan tidak lengkap'], 422);
        }
        $q = $db->prepare("INSERT INTO ulasan (nama, samaran, rating, menu_id, komentar) VALUES (?,?,?,?,?)");
        $q->bind_param('siiis', $nama, $samaran, $rating, $menuId, $komentar);
        $q->execute();
        kirim(['sukses' => true]);
    }

    // POST api.php?aksi=pesan  {nama, whatsapp, alamat, catatan, items:[{menu_id, jumlah}]}
    if ($aksi === 'pesan' && $post) {
        $nama    = trim($input['nama'] ?? '');
        $wa      = trim($input['whatsapp'] ?? '');
        $alamat  = trim($input['alamat'] ?? '');
        $catatan = trim($input['catatan'] ?? '');
        $items   = $input['items'] ?? [];
        if ($nama === '' || $wa === '' || $alamat === '' || !is_array($items) || !$items) {
            kirim(['error' => 'Data pesanan tidak lengkap'], 422);
        }

        $db->begin_transaction();
        $q = $db->prepare("INSERT INTO pesanan (nama_pembeli, no_whatsapp, alamat, catatan) VALUES (?,?,?,?)");
        $q->bind_param('ssss', $nama, $wa, $alamat, $catatan);
        $q->execute();
        $pesananId = $db->insert_id;

        // Harga diambil dari database, bukan dari browser, agar tidak bisa dimanipulasi
        $cari = $db->prepare("SELECT harga FROM menu WHERE id = ? AND tersedia = 1");
        $isi  = $db->prepare("INSERT INTO detail_pesanan (pesanan_id, menu_id, harga_satuan, jumlah, subtotal)
                              VALUES (?,?,?,?,?)");
        $total = 0;
        foreach ($items as $item) {
            $menuId = (int)($item['menu_id'] ?? 0);
            $jumlah = (int)($item['jumlah'] ?? 0);
            $cari->bind_param('i', $menuId);
            $cari->execute();
            $menu = $cari->get_result()->fetch_assoc();
            if (!$menu || $jumlah < 1 || $jumlah > 100) {
                $db->rollback();
                kirim(['error' => 'Item pesanan tidak valid'], 422);
            }
            $harga    = (int)$menu['harga'];
            $subtotal = $harga * $jumlah;
            $total   += $subtotal;
            $isi->bind_param('iiiii', $pesananId, $menuId, $harga, $jumlah, $subtotal);
            $isi->execute();
        }
        $u = $db->prepare("UPDATE pesanan SET total = ? WHERE id = ?");
        $u->bind_param('ii', $total, $pesananId);
        $u->execute();
        $db->commit();
        kirim(['sukses' => true, 'pesanan_id' => $pesananId, 'total' => $total]);
    }

    kirim(['error' => 'Aksi tidak dikenal'], 404);
} catch (Throwable $e) {
    error_log($e->getMessage());
    kirim(['error' => 'Terjadi kesalahan server'], 500);
}
