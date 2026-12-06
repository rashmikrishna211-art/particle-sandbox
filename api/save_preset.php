<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON']);
    exit;
}

$name = mb_substr(trim((string)($data['name'] ?? 'Lab Scene')), 0, 80);
$gravity = isset($data['gravity']) ? (float)$data['gravity'] : 0.18;
$windOn = !empty($data['wind_on']) ? 1 : 0;
$peak = isset($data['peak_particles']) ? max(0, (int)$data['peak_particles']) : 0;
$snapshot = (string)($data['snapshot_json'] ?? '{}');

$stmt = $conn->prepare(
    "INSERT INTO presets (name, gravity, wind_on, peak_particles, snapshot_json) VALUES (?, ?, ?, ?, ?)"
);
$stmt->bind_param('sdiis', $name, $gravity, $windOn, $peak, $snapshot);
$stmt->execute();
$id = $stmt->insert_id;
$stmt->close();

echo json_encode(['ok' => true, 'id' => $id]);