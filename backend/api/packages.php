<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bootstrap.php';
require_once __DIR__ . '/../lib/response.php';
require_once __DIR__ . '/../lib/packages.php';

requireMethod(['GET']);

try {
    $statement = database()->query(
        'SELECT p.id, p.title, p.destination_id, d.name AS destination,
                p.country, p.package_type, p.days, p.price, p.old_price,
                p.description, p.review_count, p.image_url, p.is_active,
                p.created_at, p.updated_at
         FROM packages p
         LEFT JOIN destinations d ON d.id = p.destination_id
         WHERE p.is_active = TRUE
         ORDER BY p.created_at DESC, p.id DESC'
    );

    $packages = array_map('formatPackageRow', $statement->fetchAll());

    jsonResponse([
        'status' => 'success',
        'packages' => $packages,
    ]);
} catch (PDOException | RuntimeException $exception) {
    error_log('Package query failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to load packages.',
    ], 503);
}
