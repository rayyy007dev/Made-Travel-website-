<?php

declare(strict_types=1);

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/response.php';
require_once __DIR__ . '/../../lib/auth.php';

requireMethod(['GET']);

if (extractBearerToken() === '') {
    jsonResponse(['status' => 'error', 'message' => 'Admin sign-in required.'], 401);
}

try {
    $admin = requireAdmin(database());

    jsonResponse([
        'status' => 'success',
        'admin' => [
            'username' => $admin['username'],
        ],
        'expires_at' => $admin['expires_at'],
    ]);
} catch (PDOException | RuntimeException $exception) {
    error_log('Admin session check failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to verify session.',
    ], 503);
}
