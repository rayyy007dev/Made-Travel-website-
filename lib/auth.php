<?php

declare(strict_types=1);

require_once __DIR__ . '/response.php';

const ADMIN_SESSION_HOURS = 8;
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MINUTES = 15;

function clientIpAddress(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    return substr((string) $ip, 0, 64);
}

function extractBearerToken(): string
{
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($header === '' && function_exists('getallheaders')) {
        foreach (getallheaders() as $name => $value) {
            if (strtolower((string) $name) === 'authorization') {
                $header = (string) $value;
                break;
            }
        }
    }

    if (!preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($header), $matches)) {
        return '';
    }

    return strtolower($matches[1]);
}

function isLoginRateLimited(PDO $pdo, string $ipAddress): bool
{
    $statement = $pdo->prepare(
        'SELECT COUNT(*)
         FROM admin_login_attempts
         WHERE ip_address = :ip
           AND attempted_at > NOW() - MAKE_INTERVAL(mins => :minutes)'
    );
    $statement->bindValue('ip', $ipAddress, PDO::PARAM_STR);
    $statement->bindValue('minutes', LOGIN_LOCKOUT_MINUTES, PDO::PARAM_INT);
    $statement->execute();

    return (int) $statement->fetchColumn() >= MAX_FAILED_LOGIN_ATTEMPTS;
}

function recordFailedLoginAttempt(PDO $pdo, string $ipAddress): void
{
    $pdo->prepare(
        "DELETE FROM admin_login_attempts
         WHERE attempted_at < NOW() - INTERVAL '1 day'"
    )->execute();

    $statement = $pdo->prepare(
        'INSERT INTO admin_login_attempts (ip_address) VALUES (:ip)'
    );
    $statement->execute(['ip' => $ipAddress]);
}

function clearFailedLoginAttempts(PDO $pdo, string $ipAddress): void
{
    $statement = $pdo->prepare(
        'DELETE FROM admin_login_attempts WHERE ip_address = :ip'
    );
    $statement->execute(['ip' => $ipAddress]);
}

function createAdminSession(PDO $pdo, int $adminId): array
{
    $pdo->prepare('DELETE FROM admin_sessions WHERE expires_at <= NOW()')->execute();

    $token = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $token);

    $statement = $pdo->prepare(
        'INSERT INTO admin_sessions (token_hash, admin_id, expires_at)
         VALUES (:token_hash, :admin_id, NOW() + MAKE_INTERVAL(hours => :hours))
         RETURNING expires_at'
    );
    $statement->bindValue('token_hash', $tokenHash, PDO::PARAM_STR);
    $statement->bindValue('admin_id', $adminId, PDO::PARAM_INT);
    $statement->bindValue('hours', ADMIN_SESSION_HOURS, PDO::PARAM_INT);
    $statement->execute();

    return [
        'token' => $token,
        'expires_at' => (string) $statement->fetchColumn(),
    ];
}

function requireAdmin(PDO $pdo): array
{
    $token = extractBearerToken();

    if ($token === '') {
        jsonResponse(['status' => 'error', 'message' => 'Admin sign-in required.'], 401);
    }

    $tokenHash = hash('sha256', $token);
    $statement = $pdo->prepare(
        'SELECT u.id, u.username, u.password_hash, s.expires_at
         FROM admin_sessions s
         INNER JOIN admin_users u ON u.id = s.admin_id
         WHERE s.token_hash = :token_hash
           AND s.expires_at > NOW()
         LIMIT 1'
    );
    $statement->execute(['token_hash' => $tokenHash]);
    $admin = $statement->fetch();

    if (!$admin) {
        jsonResponse(['status' => 'error', 'message' => 'Your session has expired. Please sign in again.'], 401);
    }

    return [
        'id' => (int) $admin['id'],
        'username' => (string) $admin['username'],
        'password_hash' => (string) $admin['password_hash'],
        'expires_at' => (string) $admin['expires_at'],
        'token_hash' => $tokenHash,
    ];
}

function revokeAdminSession(PDO $pdo, string $token): void
{
    if ($token === '') {
        return;
    }

    $statement = $pdo->prepare(
        'DELETE FROM admin_sessions WHERE token_hash = :token_hash'
    );
    $statement->execute(['token_hash' => hash('sha256', $token)]);
}
