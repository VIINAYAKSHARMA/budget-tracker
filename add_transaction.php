<?php
session_start();
include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$user_id = $_SESSION['user_id'];

$type = $data['type'];
$amount = $data['amount'];
$category = $data['category'];
$description = $data['description'];
$date = $data['date'];

$sql = "INSERT INTO transactions
(user_id, type, amount, category, description, date)
VALUES
('$user_id','$type','$amount','$category','$description','$date')";

$conn->query($sql);

echo json_encode([
    "success" => true
]);

?>