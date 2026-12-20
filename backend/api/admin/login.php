<?php

declare(strict_types=1);

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/response.php';
require_once __DIR__ . '/../../lib/validation.php';
require_once __DIR__ . '/../../lib/auth.php';

requireMethod(['POST']);

$data = readJsonBody();
$username = strtolower(stringValue($data, 'username', 60)) ?: 'admin';
$password = $data['password'] ?? '';

if (!is_string($password) || $password === '') {
    jsonResponse([
        'status' => 'error',
        'message' => 'Please enter the admin password.',
    ], 422);
}

try {
    $pdo = database();
    $ip = clientIpAddress();

    if (isLoginRateLimited($pdo, $ip)) {
        jsonResponse([
            'status' => 'error',
            'message' => 'Too many failed attempts. Please wait 15 minutes and try again.',
        ], 429);
    }

    $statement = $pdo->prepare(
        'SELECT id, username, password_hash
         FROM admin_users
         WHERE username = :username
         LIMIT 1'
    );
    $statement->execute(['username' => $username]);
    $admin = $statement->fetch();

    if (!$admin) {
        $adminCount = (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
        if ($adminCount === 0) {
            jsonResponse([
                'status' => 'error',
                'message' => 'No admin account is set up yet. Run php scripts/set-admin-password.php in the backend folder.',
            ], 503);
        }
    }

    if (!$admin || !password_verify($password, (string) $admin['password_hash'])) {
        recordFailedLoginAttempt($pdo, $ip);
        jsonResponse([
            'status' => 'error',
            'message' => 'Incorrect admin password.',
        ], 401);
    }

    clearFailedLoginAttempts($pdo, $ip);
    $session = createAdminSession($pdo, (int) $admin['id']);

    jsonResponse([
        'status' => 'success',
        'message' => 'Signed in successfully.',
        'token' => $session['token'],
        'expires_at' => $session['expires_at'],
        'admin' => [
            'username' => (string) $admin['username'],
        ],
    ]);
} catch (PDOException | RuntimeException $exception) {
    error_log('Admin login failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to sign in right now. Check the database setup.',
    ], 503);
}
