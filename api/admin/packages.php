<?php

declare(strict_types=1);

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/response.php';
require_once __DIR__ . '/../../lib/validation.php';
require_once __DIR__ . '/../../lib/packages.php';
require_once __DIR__ . '/../../lib/auth.php';

$method = requireMethod(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);

if (extractBearerToken() === '') {
    jsonResponse(['status' => 'error', 'message' => 'Admin sign-in required.'], 401);
}

try {
    $pdo = database();
    requireAdmin($pdo);

    if ($method === 'GET') {
        $statement = $pdo->query(
            'SELECT p.id, p.title, p.destination_id, d.name AS destination,
                    p.country, p.package_type, p.days, p.price, p.old_price,
                    p.description, p.review_count, p.image_url, p.is_active,
                    p.created_at, p.updated_at
             FROM packages p
             LEFT JOIN destinations d ON d.id = p.destination_id
             ORDER BY p.created_at DESC, p.id DESC'
        );

        jsonResponse([
            'status' => 'success',
            'packages' => array_map('formatPackageRow', $statement->fetchAll()),
        ]);
    }

    if ($method === 'POST') {
        $data = readJsonBody();
        $validated = validatePackageInput($data);

        if ($validated['errors'] !== []) {
            jsonResponse([
                'status' => 'error',
                'message' => 'Please fix the highlighted package fields.',
                'errors' => $validated['errors'],
            ], 422);
        }

        $values = $validated['values'];

        $pdo->beginTransaction();
        $destinationId = findOrCreateDestinationId($pdo, $values['destination'], $values['country']);

        $insert = $pdo->prepare(
            'INSERT INTO packages
                (title, destination_id, country, package_type, days, price, old_price,
                 description, review_count, image_url, is_active)
             VALUES
                (:title, :destination_id, :country, :package_type, :days, :price, :old_price,
                 :description, 0, :image_url, :is_active)
             RETURNING id'
        );
        $insert->execute([
            'title' => $values['title'],
            'destination_id' => $destinationId,
            'country' => $values['country'] !== '' ? $values['country'] : null,
            'package_type' => $values['package_type'],
            'days' => $values['days'] !== '' ? $values['days'] : null,
            'price' => $values['price'],
            'old_price' => $values['old_price'],
            'description' => $values['description'] !== '' ? $values['description'] : null,
            'image_url' => $values['image_url'] !== '' ? $values['image_url'] : null,
            'is_active' => $values['is_active'] ? 'true' : 'false',
        ]);
        $newId = (int) $insert->fetchColumn();
        $pdo->commit();

        jsonResponse([
            'status' => 'success',
            'message' => 'Package added successfully.',
            'package' => fetchPackageById($pdo, $newId),
        ], 201);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $data = readJsonBody();
        $id = isset($_GET['id']) ? (int) $_GET['id'] : (int) ($data['id'] ?? 0);

        if ($id <= 0) {
            jsonResponse([
                'status' => 'error',
                'message' => 'A valid package ID is required.',
            ], 400);
        }

        $exists = $pdo->prepare('SELECT id FROM packages WHERE id = :id');
        $exists->execute(['id' => $id]);
        if ($exists->fetchColumn() === false) {
            jsonResponse([
                'status' => 'error',
                'message' => 'Package not found.',
            ], 404);
        }

        // Fast path for toggling package visibility from the admin table.
        if (
            $method === 'PATCH'
            && array_key_exists('is_active', $data)
            && !array_key_exists('title', $data)
        ) {
            $isActive = boolValue($data, 'is_active', true);
            $update = $pdo->prepare(
                'UPDATE packages
                 SET is_active = :is_active, updated_at = NOW()
                 WHERE id = :id'
            );
            $update->execute([
                'is_active' => $isActive ? 'true' : 'false',
                'id' => $id,
            ]);

            jsonResponse([
                'status' => 'success',
                'message' => $isActive ? 'Package is now visible on the website.' : 'Package hidden from the website.',
                'package' => fetchPackageById($pdo, $id),
            ]);
        }

        $validated = validatePackageInput($data);

        if ($validated['errors'] !== []) {
            jsonResponse([
                'status' => 'error',
                'message' => 'Please fix the highlighted package fields.',
                'errors' => $validated['errors'],
            ], 422);
        }

        $values = $validated['values'];

        $pdo->beginTransaction();
        $destinationId = findOrCreateDestinationId($pdo, $values['destination'], $values['country']);

        $update = $pdo->prepare(
            'UPDATE packages
             SET title = :title,
                 destination_id = :destination_id,
                 country = :country,
                 package_type = :package_type,
                 days = :days,
                 price = :price,
                 old_price = :old_price,
                 description = :description,
                 image_url = :image_url,
                 is_active = :is_active,
                 updated_at = NOW()
             WHERE id = :id'
        );
        $update->execute([
            'id' => $id,
            'title' => $values['title'],
            'destination_id' => $destinationId,
            'country' => $values['country'] !== '' ? $values['country'] : null,
            'package_type' => $values['package_type'],
            'days' => $values['days'] !== '' ? $values['days'] : null,
            'price' => $values['price'],
            'old_price' => $values['old_price'],
            'description' => $values['description'] !== '' ? $values['description'] : null,
            'image_url' => $values['image_url'] !== '' ? $values['image_url'] : null,
            'is_active' => $values['is_active'] ? 'true' : 'false',
        ]);
        $pdo->commit();

        jsonResponse([
            'status' => 'success',
            'message' => 'Package updated successfully.',
            'package' => fetchPackageById($pdo, $id),
        ]);
    }

    // DELETE
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id <= 0) {
        $body = file_get_contents('php://input');
        if ($body !== false && trim($body) !== '') {
            $data = json_decode($body, true);
            if (is_array($data)) {
                $id = (int) ($data['id'] ?? 0);
            }
        }
    }

    if ($id <= 0) {
        jsonResponse([
            'status' => 'error',
            'message' => 'A valid package ID is required.',
        ], 400);
    }

    $delete = $pdo->prepare('DELETE FROM packages WHERE id = :id RETURNING id');
    $delete->execute(['id' => $id]);

    if ($delete->fetchColumn() === false) {
        jsonResponse([
            'status' => 'error',
            'message' => 'Package not found.',
        ], 404);
    }

    jsonResponse([
        'status' => 'success',
        'message' => 'Package deleted.',
        'deleted_id' => $id,
    ]);
} catch (PDOException $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ((string) $exception->getCode() === '23505') {
        jsonResponse([
            'status' => 'error',
            'message' => 'A package with this title already exists for that destination.',
        ], 409);
    }

    error_log('Admin packages request failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to save package changes.',
    ], 500);
} catch (RuntimeException $exception) {
    error_log($exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Package service is temporarily unavailable.',
    ], 503);
}
