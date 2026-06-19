<?php

$host = "IP SERVER";
$port = "PORT";
$user = "USER";
$pass = "PASSWORD";
$db   = "NAMA DATABASE";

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