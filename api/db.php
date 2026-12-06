<?php
$host   = '127.0.0.1';
$user   = 'root';
$pass   = 'YOUR_MYSQL_ROOT_PASSWORD';
$dbname = 'particle_sandbox_db';

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    header('Content-Type: application/json');
    die(json_encode(['error' => 'Database connection failed']));
}
$conn->set_charset('utf8mb4');