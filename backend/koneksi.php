<?php
// Pengaturan bawaan XAMPP. Ubah jika user/password MySQL Anda berbeda.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$db = new mysqli('localhost', 'root', '', 'dapur_rasa');
$db->set_charset('utf8mb4');
