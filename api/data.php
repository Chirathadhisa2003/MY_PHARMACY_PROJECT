<?php
// Sends pharmacies, medicines and stock from the database to the pages.
require "db.php";

$pharmacies = rows($db, "SELECT CAST(id AS CHAR) id, name, address, city, phone, email, hours
                         FROM pharmacies WHERE status = 'approved' ORDER BY id");

$medicines = rows($db, "SELECT CAST(id AS CHAR) id, name, strength, category, description AS `desc`
                        FROM medicines ORDER BY id");

$inventory = rows($db, "SELECT CAST(i.medicine_id AS CHAR) m, CAST(i.pharmacy_id AS CHAR) p, i.price, i.qty,
        DATE_FORMAT(i.updated_at, '%Y-%m-%dT%H:%i:%sZ') updated,
        (SELECT COALESCE(SUM(r.qty), 0) FROM reservations r
          WHERE r.medicine_id = i.medicine_id AND r.pharmacy_id = i.pharmacy_id
            AND r.status = 'active' AND r.expires_at > UTC_TIMESTAMP()) reserved
    FROM inventory i");

foreach ($inventory as &$item) {
    $item["price"] = (float) $item["price"];
    $item["qty"] = (int) $item["qty"];
    $item["reserved"] = (int) $item["reserved"];
}

$data = ["pharmacies" => $pharmacies, "medicines" => $medicines, "inventory" => $inventory];

header("Cache-Control: no-store");
if (isset($_GET["json"])) reply($data);

// Used as a <script> tag: creates the same variables that data.js used to create.
header("Content-Type: application/javascript");
$flags = JSON_HEX_TAG;
echo "const PHARMACIES = " . json_encode($data["pharmacies"], $flags) . ";\n";
echo "const MEDICINES = " . json_encode($data["medicines"], $flags) . ";\n";
echo "const BASE_INVENTORY = " . json_encode($data["inventory"], $flags) . ";\n";
