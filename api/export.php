<?php
/**
 * SPENDSMART – Export API
 * Accepts:  GET request
 * Returns:  CSV file download of all expenses from data.json
 *
 * This is an alternative/supplemental export endpoint.
 * The primary export uses the client-side JS CSV generator.
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/* ────────────────────────────────────
   READ EXPENSES FROM data.json
   ──────────────────────────────────── */
$dataFile = __DIR__ . '/../data.json';

if (!file_exists($dataFile)) {
    header('Content-Type: application/json');
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'No data file found. Add expenses first.']);
    exit;
}

$expenses = json_decode(file_get_contents($dataFile), true);
if (json_last_error() !== JSON_ERROR_NONE || !is_array($expenses)) {
    header('Content-Type: application/json');
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error reading data file.']);
    exit;
}

if (empty($expenses)) {
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'No expenses to export.']);
    exit;
}

/* ────────────────────────────────────
   GENERATE CSV
   ──────────────────────────────────── */
$filename = 'spendsmart_export_' . date('Y-m-d') . '.csv';

header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="' . $filename . '"');
header('Pragma: no-cache');
header('Expires: 0');

// BOM for Excel UTF-8 compatibility
echo "\xEF\xBB\xBF";

$output = fopen('php://output', 'w');

// Header row
fputcsv($output, ['ID', 'Date', 'Category', 'Description', 'Amount (INR)', 'Created At']);

// Data rows
foreach ($expenses as $e) {
    fputcsv($output, [
        $e['id']          ?? '',
        $e['date']        ?? '',
        $e['category']    ?? '',
        $e['description'] ?? '',
        number_format(floatval($e['amount'] ?? 0), 2),
        $e['createdAt']   ?? ''
    ]);
}

fclose($output);
exit;
