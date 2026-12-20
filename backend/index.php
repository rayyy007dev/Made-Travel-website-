<?php

declare(strict_types=1);

require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/response.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['status' => 'error', 'message' => 'Method not allowed.'], 405);
}

jsonResponse([
    'status' => 'success',
    'message' => 'Hyderabad Made travel backend is running.',
]);
