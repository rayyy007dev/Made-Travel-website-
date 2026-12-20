<?php

declare(strict_types=1);

require_once __DIR__ . '/../../lib/bootstrap.php';
require_once __DIR__ . '/../../lib/response.php';
require_once __DIR__ . '/../../lib/validation.php';
require_once __DIR__ . '/../../lib/packages.php';
require_once __DIR__ . '/../../lib/auth.php';

$method = requireMethod(['GET', 'PATCH']);

if (extractBearerToken() === '') {
    jsonResponse(['status' => 'error', 'message' => 'Admin sign-in required.'], 401);
}

try {
    $pdo = database();
    requireAdmin($pdo);

    if ($method === 'GET') {
        $statement = $pdo->query(
            'SELECT id, name, email, phone, destination, travel_date,
                    travelers, package_type, status, created_at
             FROM bookings
             ORDER BY created_at DESC, id DESC
             LIMIT 200'
        );

        $bookings = array_map(
            static fn (array $row): array => [
                'id' => (int) $row['id'],
                'name' => (string) $row['name'],
                'email' => (string) $row['email'],
                'phone' => (string) $row['phone'],
                'destination' => (string) $row['destination'],
                'travel_date' => (string) $row['travel_date'],
                'travelers' => (string) $row['travelers'],
                'package_type' => (string) $row['package_type'],
                'status' => (string) $row['status'],
                'created_at' => (string) $row['created_at'],
            ],
            $statement->fetchAll()
        );

        jsonResponse([
            'status' => 'success',
            'bookings' => $bookings,
        ]);
    }

    $data = readJsonBody();
    $id = isset($_GET['id']) ? (int) $_GET['id'] : (int) ($data['id'] ?? 0);
    $status = strtolower(stringValue($data, 'status', 20));

    if ($id <= 0) {
        jsonResponse([
            'status' => 'error',
            'message' => 'A valid booking ID is required.',
        ], 400);
    }

    if (!in_array($status, BOOKING_STATUSES, true)) {
        jsonResponse([
            'status' => 'error',
            'message' => 'Choose a valid booking status.',
        ], 422);
    }

    $update = $pdo->prepare(
        'UPDATE bookings
         SET status = :status
         WHERE id = :id
         RETURNING id, status'
    );
    $update->execute([
        'id' => $id,
        'status' => $status,
    ]);
    $updated = $update->fetch();

    if (!$updated) {
        jsonResponse([
            'status' => 'error',
            'message' => 'Booking enquiry not found.',
        ], 404);
    }

    jsonResponse([
        'status' => 'success',
        'message' => 'Enquiry status updated.',
        'booking' => [
            'id' => (int) $updated['id'],
            'status' => (string) $updated['status'],
        ],
    ]);
} catch (PDOException | RuntimeException $exception) {
    error_log('Admin bookings request failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to process bookings right now.',
    ], 500);
}
