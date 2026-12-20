<?php

declare(strict_types=1);

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/response.php';
require_once __DIR__ . '/../../lib/auth.php';

requireMethod(['POST']);

if (extractBearerToken() === '') {
    jsonResponse(['status' => 'error', 'message' => 'Admin sign-in required.'], 401);
}

try {
    $pdo = database();
    $admin = requireAdmin($pdo);
    $data = readJsonBody();

    $currentPassword = $data['currentPassword'] ?? '';
    $newPassword = $data['newPassword'] ?? '';

    if (!is_string($currentPassword) || !password_verify($currentPassword, $admin['password_hash'])) {
        jsonResponse([
            'status' => 'error',
            'message' => 'Current password is incorrect.',
        ], 422);
    }

    if (!is_string($newPassword) || strlen($newPassword) < 8) {
        jsonResponse([
            'status' => 'error',
            'message' => 'New password must be at least 8 characters long.',
        ], 422);
    }

    if (strlen($newPassword) > 128) {
        jsonResponse([
            'status' => 'error',
            'message' => 'New password is too long.',
        ], 422);
    }

    $hash = password_hash($newPassword, PASSWORD_DEFAULT);

    $pdo->beginTransaction();

    $update = $pdo->prepare(
        'UPDATE admin_users
         SET password_hash = :password_hash, updated_at = NOW()
         WHERE id = :id'
    );
    $update->execute([
        'password_hash' => $hash,
        'id' => $admin['id'],
    ]);

    $revokeOthers = $pdo->prepare(
        'DELETE FROM admin_sessions
         WHERE admin_id = :admin_id AND token_hash <> :current_hash'
    );
    $revokeOthers->execute([
        'admin_id' => $admin['id'],
        'current_hash' => $admin['token_hash'],
    ]);

    $pdo->commit();

    jsonResponse([
        'status' => 'success',
        'message' => 'Admin password updated successfully.',
    ]);
} catch (PDOException | RuntimeException $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log('Password update failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to update password right now.',
    ], 500);
}
