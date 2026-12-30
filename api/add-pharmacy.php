<?php
require "db.php";
$in = input();
$limits = ["name" => 100, "owner" => 100, "email" => 100, "phone" => 20, "address" => 255,
           "city" => 50, "reg_no" => 50, "hours" => 50];
$values = [];
foreach ($limits as $field => $max) {
    $value = trim($in[$field] ?? "");
    if ($value === "" || mb_strlen($value) > $max) reply(["error" => "Please check the field: $field"], 400);
    $values[] = $value;
}
run($db, "INSERT INTO pharmacies (name, owner, email, phone, address, city, reg_no, hours)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)", $values);
reply(["ok" => true]);
