<?php

header('Content-Type: application/json');

$conn = new mysqli(
    "IP SERVER",
    "NAMA USER",
    "PASSWORD",
    "NAMA DATABASE",
    "PORT""
);

$tglAwal = $_GET['awal'] ?? date('Y-m-d');
$tglAkhir = $_GET['akhir'] ?? date('Y-m-d');

$sql = "
SELECT
    t.no_rawat,
    j.nobooking,
    p.nm_poli,
    d.nm_dokter,
    r.jam_reg,
    pr.jam_soapie,
    r.tgl_registrasi,
    t.taskid,
    t.waktu
FROM referensi_mobilejkn_bpjs_taskid t

LEFT JOIN referensi_mobilejkn_bpjs j
    ON t.no_rawat = j.no_rawat

LEFT JOIN reg_periksa r
    ON t.no_rawat = r.no_rawat

LEFT JOIN poliklinik p
    ON r.kd_poli = p.kd_poli

LEFT JOIN dokter d
    ON r.kd_dokter = d.kd_dokter

LEFT JOIN referensi_mobilejkn_bpjs_batal b
    ON t.no_rawat = b.no_rawat_batal

LEFT JOIN (
    SELECT
        no_rawat,
        MIN(jam_rawat) AS jam_soapie
    FROM pemeriksaan_ralan
    GROUP BY no_rawat
) pr
ON t.no_rawat = pr.no_rawat

WHERE DATE(t.waktu)
BETWEEN '$tglAwal'
AND '$tglAkhir'

AND r.kd_poli NOT IN ('U0025','IGDK','UMU','UMUM','U0039','U0053')

ORDER BY t.no_rawat, t.taskid
";

$result = $conn->query($sql);

$data = [];

while($row = $result->fetch_assoc()) {

    $no_rawat = $row['no_rawat'];
    $taskid   = $row['taskid'];
    $waktu    = date('H:i:s', strtotime($row['waktu']));

    if(!isset($data[$no_rawat])){

        $data[$no_rawat] = [
            "noRawat" => $no_rawat,
            "nobooking" => $row['nobooking'] ?? '',
            "poli"      => $row['nm_poli'] ?? '',
            "dokter"    => $row['nm_dokter'] ?? '',
            "task3" => "---",
            "task4" => "---",
            "task5" => "---",
            "task6" => "---",
            "task7" => "---",
            "jamReg" => $row['jam_reg'] ?? '',
            "jamSoapie" => $row['jam_soapie'] ?? '',
            "tglPeriksa" => $row['tgl_registrasi'] ?? '',
            "isBatal" => !empty($row['no_rawat_batal'])
        ];
    }

    $data[$no_rawat]["task".$taskid] = $waktu;
}

// echo json_encode(array_values($data));
// echo json_encode($data, JSON_PRETTY_PRINT);
echo json_encode(
    array_values($data),
    JSON_PRETTY_PRINT
);