<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bootstrap.php';
require_once __DIR__ . '/../lib/response.php';

requireMethod(['GET']);

try {
    $statement = database()->query(
        'SELECT id, name, country, description, image_url
         FROM destinations
         WHERE is_active = TRUE
         ORDER BY name'
    );

    $destinations = array_map(
        static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'country' => $row['country'] !== null ? (string) $row['country'] : '',
            'description' => $row['description'] !== null ? (string) $row['description'] : '',
            'image_url' => $row['image_url'] !== null ? (string) $row['image_url'] : '',
        ],
        $statement->fetchAll()
    );

    jsonResponse([
        'status' => 'success',
        'destinations' => $destinations,
    ]);
} catch (PDOException | RuntimeException $exception) {
    error_log('Destination query failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to load destinations.',
    ], 503);
}
