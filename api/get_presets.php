<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$presets = [];
$res = $conn->query("SELECT id, name, gravity, wind_on, peak_particles, snapshot_json, created_at FROM presets ORDER BY id DESC LIMIT 30");
if ($res) {
    while ($row = $res->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['gravity'] = (float)$row['gravity'];
        $row['wind_on'] = (int)$row['wind_on'];
        $row['peak_particles'] = (int)$row['peak_particles'];
        $presets[] = $row;
    }
}

echo json_encode(['presets' => $presets]);