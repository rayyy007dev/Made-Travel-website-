<?php

declare(strict_types=1);

require_once __DIR__ . '/../lib/bootstrap.php';
require_once __DIR__ . '/../lib/response.php';
require_once __DIR__ . '/../lib/validation.php';

requireMethod(['POST']);

$data = readJsonBody();
$email = strtolower(stringValue($data, 'email', 254));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse([
        'status' => 'error',
        'message' => 'A valid email address is required.',
        'errors' => ['email' => 'A valid email address is required.'],
    ], 422);
}

try {
    $pdo = database();
    $statement = $pdo->prepare(
        'INSERT INTO newsletter_subscribers (email)
         VALUES (:email)
         RETURNING id, subscribed_at'
    );
    $statement->execute(['email' => $email]);
    $subscriber = $statement->fetch();

    jsonResponse([
        'status' => 'success',
        'message' => 'Thank you for subscribing!',
        'subscriber' => [
            'id' => (int) $subscriber['id'],
            'subscribed_at' => (string) $subscriber['subscribed_at'],
        ],
    ], 201);
} catch (PDOException $exception) {
    if ((string) $exception->getCode() === '23505') {
        jsonResponse([
            'status' => 'error',
            'message' => 'This email is already subscribed.',
        ], 409);
    }

    error_log('Newsletter insert failed: ' . $exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Unable to save the subscription. Please try again.',
    ], 500);
} catch (RuntimeException $exception) {
    error_log($exception->getMessage());
    jsonResponse([
        'status' => 'error',
        'message' => 'Newsletter service is temporarily unavailable.',
    ], 503);
}
