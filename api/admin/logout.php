<?php

declare(strict_types=1);

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/response.php';
require_once __DIR__ . '/../../lib/auth.php';

requireMethod(['POST']);

try {
    $token = extractBearerToken();
    if ($token !== '') {
        revokeAdminSession(database(), $token);
    }

    jsonResponse([
        'status' => 'success',
        'message' => 'Signed out successfully.',
    ]);
} catch (PDOException | RuntimeException $exception) {
    error_log('Admin logout failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to sign out cleanly.',
    ], 503);
}
