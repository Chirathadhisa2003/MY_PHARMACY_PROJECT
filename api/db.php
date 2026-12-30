<?php
// Database connection. XAMPP defaults: user "root", empty password.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$db = new mysqli("localhost", "root", "", "medifind");
$db->set_charset("utf8mb4");
$db->query("SET time_zone = '+00:00'");

// Run a prepared statement (safe against SQL injection).
function run($db, $sql, $values = []) {
    $stmt = $db->prepare($sql);
    if ($values) {
        $stmt->bind_param(str_repeat("s", count($values)), ...$values);
    }
    $stmt->execute();
    return $stmt;
}

function rows($db, $sql, $values = []) {
    return run($db, $sql, $values)->get_result()->fetch_all(MYSQLI_ASSOC);
}

function reply($data, $status = 200) {
    http_response_code($status);
    header("Content-Type: application/json");
    echo json_encode($data);
    exit;
}

// Read the JSON sent by JavaScript.
function input() {
    if ($_SERVER["REQUEST_METHOD"] !== "POST") reply(["error" => "POST only"], 405);
    $data = json_decode(file_get_contents("php://input"), true);
    if (!is_array($data)) reply(["error" => "Invalid request"], 400);
    return $data;
}

function checkPin($db, $pharmacyId, $pin) {
    $found = rows($db, "SELECT id FROM pharmacies WHERE id = ? AND pin_hash = ? AND status = 'approved'",
        [$pharmacyId, hash("sha256", (string) $pin)]);
    if (!$found) reply(["error" => "Wrong PIN. Please try again."], 401);
}
