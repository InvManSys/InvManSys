<?php

session_start();
header('Content-Type: application/json');

require __DIR__ . '/../helpers/validation.php';
require __DIR__ . '/../models/User.php';

function respond(int $status, bool $success, string $message): never
{
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'Method not allowed');
}

$data = validateLogin($_POST);

if ($data['error'] !== null) {
    respond(422, false, $data['error']);
}


try {
    require __DIR__ . '/../config/db.php';

    $userModel = new User($pdo);
    $user = $userModel->findByEmail($data['email']);
} catch (PDOException $e) {
    error_log($e->getMessage());
    respond(500, false, 'Something went wrong. Please try again.');
}

if (!$user || !password_verify($data['password'], $user['password_hash'])) {
    respond(401, false, 'Wrong email or password');
}

session_regenerate_id(true);
$_SESSION['user_id']  = $user['id'];
$_SESSION['store_id'] = $user['store_id'];
$_SESSION['role']     = $user['role'];

respond(200, true, 'Login successful');

//tests.
//wrong method input
//wrong email input and wrong password input
//brute force attack prevention
//sql injection prevention