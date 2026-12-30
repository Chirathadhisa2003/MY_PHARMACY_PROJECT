<?php
require "db.php";
$in = input();
$m = (int) ($in["m"] ?? 0);
$p = (int) ($in["p"] ?? 0);
$qty = (int) ($in["qty"] ?? 0);
$name = trim($in["name"] ?? "");
$phone = trim($in["phone"] ?? "");

if ($qty < 1 || $name === "" || mb_strlen($name) > 60 || !preg_match('/^0[0-9]{9}$/', $phone)) {
    reply(["error" => "Please check your name, phone number and quantity."], 400);
}

$db->begin_transaction();
// FOR UPDATE locks the row, so two people cannot reserve the same last item.
$stock = rows($db, "SELECT qty FROM inventory WHERE medicine_id = ? AND pharmacy_id = ? FOR UPDATE", [$m, $p]);
if (!$stock) reply(["error" => "Medicine not found."], 404);

$held = rows($db, "SELECT COALESCE(SUM(qty), 0) total FROM reservations
    WHERE medicine_id = ? AND pharmacy_id = ? AND status = 'active' AND expires_at > UTC_TIMESTAMP() FOR UPDATE", [$m, $p]);
$available = max(0, $stock[0]["qty"] - $held[0]["total"]);
if ($qty > $available) reply(["error" => "Only $available left. Please choose a smaller quantity."], 409);

$code = "MF-" . strtoupper(bin2hex(random_bytes(3)));
run($db, "INSERT INTO reservations (code, medicine_id, pharmacy_id, qty, customer_name, phone, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP() + INTERVAL 2 HOUR)", [$code, $m, $p, $qty, $name, $phone]);
$db->commit();
reply(["code" => $code]);
