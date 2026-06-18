<?php

$host = "HOST";
$port = "3306";
$user = "USER";
$pass = "PASSWORD";
$db   = "sik";

$conn = new mysqli(
    $host,
    $user,
    $pass,
    $db,
    $port
);

if ($conn->connect_error) {
    die("Gagal: " . $conn->connect_error);
}

echo "Koneksi Berhasil";

?>