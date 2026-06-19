<?php

date_default_timezone_set('Asia/Jakarta');

$consId = 'XXXX';
$secretKey = 'XXXX';
$userKey = 'XXXX';

$timestamp = time();

$signature = base64_encode(
    hash_hmac(
        'sha256',
        $consId . "&" . $timestamp,
        $secretKey,
        true
    )
);

echo json_encode([
    'consid' => $consId,
    'timestamp' => $timestamp,
    'signature' => $signature
]);