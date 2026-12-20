<?php

declare(strict_types=1);

function jsonResponse(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $body = file_get_contents('php://input');

    if ($body === false || trim($body) === '') {
        jsonResponse(['status' => 'error', 'message' => 'Request body is required.'], 400);
    }

    $data = json_decode($body, true);

    if (!is_array($data)) {
        jsonResponse(['status' => 'error', 'message' => 'Request body must contain valid JSON.'], 400);
    }

    return $data;
}

function requireMethod(array $allowedMethods): string
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if (!in_array($method, $allowedMethods, true)) {
        header('Allow: ' . implode(', ', $allowedMethods));
        jsonResponse(['status' => 'error', 'message' => 'Method not allowed.'], 405);
    }

    return $method;
}
