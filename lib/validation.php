<?php

declare(strict_types=1);

function stringLength(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8');
    }

    $count = preg_match_all('/./us', $value);
    return $count === false ? strlen($value) : $count;
}

function stringValue(array $data, string $key, int $maxLength = 255): string
{
    $value = $data[$key] ?? '';

    if (!is_string($value)) {
        return '';
    }

    $value = trim($value);

    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $maxLength, 'UTF-8');
    }

    if (preg_match('/^.{0,' . $maxLength . '}/us', $value, $matches) === 1) {
        return $matches[0];
    }

    return substr($value, 0, $maxLength);
}

function rawStringValue(array $data, string $key): string
{
    $value = $data[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

function nullableIntValue(array $data, string $key, array &$errors, string $label): ?int
{
    if (!array_key_exists($key, $data) || $data[$key] === null || $data[$key] === '') {
        return null;
    }

    $raw = $data[$key];

    if (is_int($raw)) {
        $value = $raw;
    } elseif (is_string($raw) && preg_match('/^-?\d+$/', trim($raw)) === 1) {
        $value = (int) trim($raw);
    } else {
        $errors[$key] = "{$label} must be a whole number.";
        return null;
    }

    if ($value < 0) {
        $errors[$key] = "{$label} cannot be negative.";
        return null;
    }

    if ($value > 10000000) {
        $errors[$key] = "{$label} is too large.";
        return null;
    }

    return $value;
}

function boolValue(array $data, string $key, bool $default = true): bool
{
    if (!array_key_exists($key, $data)) {
        return $default;
    }

    $raw = $data[$key];

    if (is_bool($raw)) {
        return $raw;
    }

    if (is_int($raw)) {
        return $raw !== 0;
    }

    if (is_string($raw)) {
        $normalized = strtolower(trim($raw));
        if (in_array($normalized, ['1', 'true', 'yes', 'on'], true)) {
            return true;
        }
        if (in_array($normalized, ['0', 'false', 'no', 'off'], true)) {
            return false;
        }
    }

    return $default;
}

function isValidImageUrl(string $url): bool
{
    if ($url === '') {
        return true;
    }

    if (str_starts_with($url, '/')) {
        return !str_starts_with($url, '//') && !str_contains($url, '..') && preg_match('/\s/', $url) !== 1;
    }

    if (filter_var($url, FILTER_VALIDATE_URL) === false) {
        return false;
    }

    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
    return in_array($scheme, ['http', 'https'], true);
}
