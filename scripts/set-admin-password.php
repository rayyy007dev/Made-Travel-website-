<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("This script can only be run from the command line.\n");
}

require_once __DIR__ . '/../config/db.php';

$password = $argv[1] ?? '';
$username = strtolower(trim($argv[2] ?? 'admin'));

if ($password === '') {
    fwrite(STDOUT, 'Enter new admin password (minimum 8 characters): ');
    $input = fgets(STDIN);
    $password = $input === false ? '' : rtrim($input, "\r\n");
}

if (strlen($password) < 8) {
    fwrite(STDERR, "Error: password must be at least 8 characters long.\n");
    exit(1);
}

if ($username === '') {
    fwrite(STDERR, "Error: username cannot be empty.\n");
    exit(1);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$pdo = database();

$statement = $pdo->prepare(
    'INSERT INTO admin_users (username, password_hash)
     VALUES (:username, :password_hash)
     ON CONFLICT (username)
     DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW()
     RETURNING id'
);
$statement->execute([
    'username' => $username,
    'password_hash' => $hash,
]);

$adminId = (int) $statement->fetchColumn();

$pdo->prepare('DELETE FROM admin_sessions WHERE admin_id = :admin_id')
    ->execute(['admin_id' => $adminId]);

fwrite(STDOUT, "Admin password updated for '{$username}'. Previous sessions cleared.\n");
