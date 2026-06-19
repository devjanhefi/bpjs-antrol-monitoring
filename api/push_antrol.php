
<?php

header('Content-Type: application/json');

$conn = new mysqli(
    "IP SERVER",
    "NAMA USER",
    "PASSWORD",
    "NAMA DATABASE",
    "PORT"
);


date_default_timezone_set('Asia/Jakarta');

$data = json_decode(
    file_get_contents("php://input"),
    true
);

$consId = 'XXXX';
$secretKey = 'XXXX';
$userKey = 'XXXX';

$timestamp = time();

$signature = base64_encode(
    hash_hmac(
        'sha256',
        $consId . '&' . $timestamp,
        $secretKey,
        true
    )
);

$url =
    'https://apijkn.bpjs-kesehatan.go.id/antreanrs/antrean/updatewaktu';

$headers = [
    'X-cons-id: ' . $consId,
    'X-timestamp: ' . $timestamp,
    'X-signature: ' . $signature,
    'user_key: ' . $userKey,
    'Content-Type: application/json'
];

$ch = curl_init();

curl_setopt_array($ch, [
    CURLOPT_URL => $url,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => $headers,
    CURLOPT_POSTFIELDS => json_encode($data)
]);

$response = curl_exec($ch);

$error = curl_error($ch);

curl_close($ch);

if($error){
    echo json_encode([
        'status' => false,
        'error' => $error
    ]);
    exit;
}

$result =
    json_decode(
        $response,
        true
    );

if(
    isset($result['metadata']['code']) &&
    $result['metadata']['code'] == 200
){

    $rawat =
        $data['no_rawat'];

    $taskid =
        $data['taskid'];

    $waktuDb =
        date(
            'Y-m-d H:i:s',
            $data['waktu'] / 1000
        );

    $cek =
        $conn->prepare(
            "SELECT 1
             FROM referensi_mobilejkn_bpjs_taskid
             WHERE no_rawat=?
             AND taskid=?"
        );

    $cek->bind_param(
        "si",
        $rawat,
        $taskid
    );

    $cek->execute();

    $cek->store_result();

    if(
        $cek->num_rows == 0
    ){

        $insert =
            $conn->prepare(
                "INSERT INTO
                 referensi_mobilejkn_bpjs_taskid
                 (
                    no_rawat,
                    taskid,
                    waktu
                 )
                 VALUES
                 (
                    ?,
                    ?,
                    ?
                 )"
            );

        $insert->bind_param(
            "sis",
            $rawat,
            $taskid,
            $waktuDb
        );

        $insert->execute();

    }

}

echo $response;