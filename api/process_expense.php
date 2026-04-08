<?php
/**
 * SPENDSMART – Process Expense API
 * Accepts: POST JSON with expense data
 * Returns: JSON response with validation + optional file save
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only accept POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Read JSON input
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON payload']);
    exit;
}

/* ────────────────────────────────────
   VALIDATION
   ──────────────────────────────────── */
$errors = [];

// Amount
$amount = isset($data['amount']) ? floatval($data['amount']) : null;
if ($amount === null || $amount <= 0) {
    $errors[] = 'Amount must be a positive number.';
}
if ($amount > 10000000) {
    $errors[] = 'Amount is unrealistically large.';
}

// Date
$date = isset($data['date']) ? trim($data['date']) : '';
if (empty($date)) {
    $errors[] = 'Date is required.';
} else {
    $d = DateTime::createFromFormat('Y-m-d', $date);
    if (!$d || $d->format('Y-m-d') !== $date) {
        $errors[] = 'Invalid date format. Use YYYY-MM-DD.';
    }
}

// Category
$category = isset($data['category']) ? trim($data['category']) : '';
if (empty($category)) {
    $errors[] = 'Category is required.';
}

// Description (optional but sanitize)
$description = isset($data['description']) ? trim(strip_tags($data['description'])) : '';
if (strlen($description) > 200) {
    $errors[] = 'Description must be 200 characters or fewer.';
}

// Return validation errors
if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Validation failed',
        'errors'  => $errors
    ]);
    exit;
}

/* ────────────────────────────────────
   CLEAN DATA
   ──────────────────────────────────── */
$expense = [
    'id'          => uniqid('exp_', true),
    'amount'      => round($amount, 2),
    'category'    => htmlspecialchars($category, ENT_QUOTES, 'UTF-8'),
    'date'        => $date,
    'description' => htmlspecialchars($description, ENT_QUOTES, 'UTF-8'),
    'createdAt'   => date('c') // ISO 8601
];

/* ────────────────────────────────────
   OPTIONAL: SAVE TO JSON FILE
   ──────────────────────────────────── */
$dataFile = __DIR__ . '/../data.json';
$fileSaved = false;

try {
    // Read existing data
    if (file_exists($dataFile)) {
        $existing = json_decode(file_get_contents($dataFile), true) ?? [];
    } else {
        $existing = [];
    }

    // Append new expense
    array_unshift($existing, $expense); // newest first

    // Keep only last 1000 entries to prevent unbounded growth
    if (count($existing) > 1000) {
        $existing = array_slice($existing, 0, 1000);
    }

    // Write back
    $written = file_put_contents($dataFile, json_encode($existing, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    $fileSaved = $written !== false;
} catch (Exception $e) {
    // File storage failure is non-fatal – localStorage is the primary store
    $fileSaved = false;
}

/* ────────────────────────────────────
   RESPONSE
   ──────────────────────────────────── */
echo json_encode([
    'success'   => true,
    'message'   => 'Expense processed successfully.',
    'expense'   => $expense,
    'fileSaved' => $fileSaved
]);
