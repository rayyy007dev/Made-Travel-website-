<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bootstrap.php';
require_once __DIR__ . '/../lib/response.php';
require_once __DIR__ . '/../lib/validation.php';
require_once __DIR__ . '/../lib/packages.php';

requireMethod(['POST']);

$data = readJsonBody();

$name = stringValue($data, 'name', 100);
$email = strtolower(stringValue($data, 'email', 254));
$phone = stringValue($data, 'phone', 30);
$destination = stringValue($data, 'destination', 100);
$travelDate = stringValue($data, 'travelDate', 10);
$travelers = stringValue($data, 'travelers', 10);
$packageType = stringValue($data, 'packageType', 50);

$errors = [];

if (stringLength($name) < 2) {
    $errors['name'] = 'Name must contain at least 2 characters.';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'A valid email address is required.';
}

$phoneDigits = preg_replace('/\D+/', '', $phone) ?? '';
if (strlen($phoneDigits) < 7 || strlen($phoneDigits) > 15) {
    $errors['phone'] = 'A valid phone number is required.';
}

if ($destination === '') {
    $errors['destination'] = 'Destination is required.';
}

$date = DateTimeImmutable::createFromFormat('!Y-m-d', $travelDate);
$dateErrors = DateTimeImmutable::getLastErrors();
if (
    !$date
    || ($dateErrors !== false && ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0))
) {
    $errors['travelDate'] = 'Travel date must use YYYY-MM-DD format.';
} elseif ($date < new DateTimeImmutable('today')) {
    $errors['travelDate'] = 'Travel date cannot be in the past.';
}

$allowedTravelers = ['1', '2', '3', '4', '5', '6+'];
if (!in_array($travelers, $allowedTravelers, true)) {
    $errors['travelers'] = 'Invalid traveler count.';
}

if (!in_array($packageType, PACKAGE_TYPES, true)) {
    $errors['packageType'] = 'Invalid package type.';
}

if ($errors !== []) {
    jsonResponse([
        'status' => 'error',
        'message' => 'Please correct the highlighted fields.',
        'errors' => $errors,
    ], 422);
}

try {
    $pdo = database();
    $statement = $pdo->prepare(
        'INSERT INTO bookings
            (name, email, phone, destination, travel_date, travelers, package_type)
         VALUES
            (:name, :email, :phone, :destination, :travel_date, :travelers, :package_type)
         RETURNING id, created_at'
    );
    $statement->execute([
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'destination' => $destination,
        'travel_date' => $travelDate,
        'travelers' => $travelers,
        'package_type' => $packageType,
    ]);

    $booking = $statement->fetch();

    jsonResponse([
        'status' => 'success',
        'message' => 'Booking request submitted successfully. Our team will reach out soon.',
        'booking' => [
            'id' => (int) $booking['id'],
            'created_at' => (string) $booking['created_at'],
        ],
    ], 201);
} catch (PDOException $exception) {
    error_log('Booking insert failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to save the booking. Please try again.',
    ], 500);
} catch (RuntimeException $exception) {
    error_log($exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Booking service is temporarily unavailable.',
    ], 503);
}
