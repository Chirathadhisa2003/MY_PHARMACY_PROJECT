<?php
// Pharmacy actions: list reservations, save stock, collected / cancel.
require "db.php";
$in = input();
$p = (int) ($in["p"] ?? 0);
checkPin($db, $p, $in["pin"] ?? "");
$action = $in["action"] ?? "";

if ($action === "save") {
    $m = (int) ($in["m"] ?? 0);
    $price = $in["price"] ?? null;
    $qty = $in["qty"] ?? null;
    if (!is_numeric($price) || $price < 0 || !is_int($qty) || $qty < 0) {
        reply(["error" => "Enter a valid price and quantity."], 400);
    }
    if (!rows($db, "SELECT id FROM medicines WHERE id = ?", [$m])) reply(["error" => "Medicine not found."], 404);
    run($db, "INSERT INTO inventory (medicine_id, pharmacy_id, price, qty, updated_at)
        VALUES (?, ?, ?, ?, UTC_TIMESTAMP())
        ON DUPLICATE KEY UPDATE price = VALUES(price), qty = VALUES(qty), updated_at = VALUES(updated_at)",
        [$m, $p, $price, $qty]);
} elseif ($action === "collected" || $action === "cancel") {
    $db->begin_transaction();
    $found = rows($db, "SELECT * FROM reservations WHERE code = ? AND pharmacy_id = ? AND status = 'active' FOR UPDATE",
        [$in["code"] ?? "", $p]);
    if (!$found) reply(["error" => "Reservation not found."], 404);
    $r = $found[0];
    run($db, "UPDATE reservations SET status = ? WHERE code = ?",
        [$action === "collected" ? "collected" : "cancelled", $r["code"]]);
    if ($action === "collected") {
        run($db, "UPDATE inventory SET qty = GREATEST(qty - ?, 0), updated_at = UTC_TIMESTAMP()
            WHERE medicine_id = ? AND pharmacy_id = ?", [$r["qty"], $r["medicine_id"], $p]);
    }
    $db->commit();
} elseif ($action !== "list") {
    reply(["error" => "Unknown action"], 400);
}

reply(["reservations" => rows($db, "SELECT code, CAST(medicine_id AS CHAR) m, qty, customer_name name, phone,
    DATE_FORMAT(expires_at, '%Y-%m-%dT%H:%i:%sZ') expires
    FROM reservations WHERE pharmacy_id = ? AND status = 'active' AND expires_at > UTC_TIMESTAMP()
    ORDER BY expires_at", [$p])]);
