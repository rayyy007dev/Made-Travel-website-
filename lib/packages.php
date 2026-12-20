<?php

declare(strict_types=1);

require_once __DIR__ . '/validation.php';

const PACKAGE_TYPES = ['Domestic', 'International', 'Honeymoon', 'Family', 'Umrah'];
const BOOKING_STATUSES = ['pending', 'contacted', 'confirmed', 'cancelled'];

function formatPackageRow(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'title' => (string) $row['title'],
        'destination_id' => $row['destination_id'] !== null ? (int) $row['destination_id'] : null,
        'destination' => $row['destination'] !== null ? (string) $row['destination'] : '',
        'country' => $row['country'] !== null ? (string) $row['country'] : '',
        'package_type' => $row['package_type'] !== null ? (string) $row['package_type'] : 'International',
        'days' => $row['days'] !== null ? (string) $row['days'] : '',
        'price' => $row['price'] !== null ? (int) $row['price'] : null,
        'old_price' => $row['old_price'] !== null ? (int) $row['old_price'] : null,
        'description' => $row['description'] !== null ? (string) $row['description'] : '',
        'review_count' => (int) ($row['review_count'] ?? 0),
        'image_url' => $row['image_url'] !== null ? (string) $row['image_url'] : '',
        'is_active' => (bool) ($row['is_active'] ?? true),
        'created_at' => (string) ($row['created_at'] ?? ''),
        'updated_at' => (string) ($row['updated_at'] ?? $row['created_at'] ?? ''),
    ];
}

function findOrCreateDestinationId(PDO $pdo, string $destinationName, string $country): ?int
{
    if ($destinationName === '') {
        return null;
    }

    $lookup = $pdo->prepare(
        'SELECT id FROM destinations WHERE LOWER(name) = LOWER(:name) LIMIT 1'
    );
    $lookup->execute(['name' => $destinationName]);
    $existingId = $lookup->fetchColumn();

    if ($existingId !== false) {
        return (int) $existingId;
    }

    $insert = $pdo->prepare(
        'INSERT INTO destinations (name, country, is_active)
         VALUES (:name, :country, TRUE)
         RETURNING id'
    );
    $insert->execute([
        'name' => $destinationName,
        'country' => $country !== '' ? $country : null,
    ]);

    return (int) $insert->fetchColumn();
}

function validatePackageInput(array $data): array
{
    $errors = [];

    $rawTitle = rawStringValue($data, 'title');
    $title = stringValue($data, 'title', 150);
    if (stringLength($rawTitle) < 2) {
        $errors['title'] = 'Package title must contain at least 2 characters.';
    } elseif (stringLength($rawTitle) > 150) {
        $errors['title'] = 'Package title cannot exceed 150 characters.';
    }

    $rawDestination = rawStringValue($data, 'destination');
    $destination = stringValue($data, 'destination', 100);
    if ($rawDestination === '') {
        $errors['destination'] = 'Destination is required.';
    } elseif (stringLength($rawDestination) > 100) {
        $errors['destination'] = 'Destination name cannot exceed 100 characters.';
    }

    $rawCountry = rawStringValue($data, 'country');
    $country = stringValue($data, 'country', 100);
    if (stringLength($rawCountry) > 100) {
        $errors['country'] = 'Country cannot exceed 100 characters.';
    }

    $defaultType = strtolower($country) === 'india' ? 'Domestic' : 'International';
    $packageType = stringValue($data, 'package_type', 50);
    if ($packageType === '') {
        $packageType = stringValue($data, 'packageType', 50) ?: $defaultType;
    }
    if (!in_array($packageType, PACKAGE_TYPES, true)) {
        $errors['package_type'] = 'Choose a valid package type.';
    }

    $rawDays = rawStringValue($data, 'days');
    $days = stringValue($data, 'days', 30);
    if (stringLength($rawDays) > 30) {
        $errors['days'] = 'Duration cannot exceed 30 characters.';
    }

    $price = nullableIntValue($data, 'price', $errors, 'Price');
    $oldPrice = nullableIntValue($data, 'old_price', $errors, 'Original price');

    if ($price === 0) {
        $price = null;
    }
    if ($oldPrice === 0) {
        $oldPrice = null;
    }

    if ($price !== null && $oldPrice !== null && $oldPrice < $price) {
        $errors['old_price'] = 'Original price must be greater than or equal to the selling price.';
    }

    $rawDescription = rawStringValue($data, 'description');
    $description = stringValue($data, 'description', 600);
    if (stringLength($rawDescription) > 600) {
        $errors['description'] = 'Description cannot exceed 600 characters.';
    }

    $imageUrl = rawStringValue($data, 'image_url');
    if (strlen($imageUrl) > 500 || !isValidImageUrl($imageUrl)) {
        $errors['image_url'] = 'Enter a valid http(s) URL or a local /images/... path.';
    }

    $isActive = boolValue($data, 'is_active', true);

    return [
        'errors' => $errors,
        'values' => [
            'title' => $title,
            'destination' => $destination,
            'country' => $country,
            'package_type' => $packageType,
            'days' => $days,
            'price' => $price,
            'old_price' => $oldPrice,
            'description' => $description,
            'image_url' => $imageUrl,
            'is_active' => $isActive,
        ],
    ];
}

function fetchPackageById(PDO $pdo, int $id): ?array
{
    $statement = $pdo->prepare(
        'SELECT p.id, p.title, p.destination_id, d.name AS destination,
                p.country, p.package_type, p.days, p.price, p.old_price,
                p.description, p.review_count, p.image_url, p.is_active,
                p.created_at, p.updated_at
         FROM packages p
         LEFT JOIN destinations d ON d.id = p.destination_id
         WHERE p.id = :id'
    );
    $statement->execute(['id' => $id]);
    $row = $statement->fetch();

    return $row ? formatPackageRow($row) : null;
}
