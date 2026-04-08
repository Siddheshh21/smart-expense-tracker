<?php
/**
 * SPENDSMART – Insights API
 * Accepts:  POST JSON with analytics data
 * Returns:  JSON array of AI insight objects
 *
 * This supplements client-side insights with
 * server-computed statistical analysis.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'insights' => []]);
    exit;
}

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (json_last_error() !== JSON_ERROR_NONE || empty($data)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'insights' => []]);
    exit;
}

/* ────────────────────────────────────
   EXTRACT INPUT
   ──────────────────────────────────── */
$expenses       = is_array($data['expenses'])        ? $data['expenses']       : [];
$catTotals      = is_array($data['catTotals'])        ? $data['catTotals']      : [];
$budget         = isset($data['budget'])              ? floatval($data['budget']) : 0;
$thisMonthTotal = isset($data['thisMonthTotal'])      ? floatval($data['thisMonthTotal']) : 0;

/* ────────────────────────────────────
   SERVER-SIDE INSIGHT GENERATION
   ──────────────────────────────────── */
$insights = [];

if (empty($expenses)) {
    echo json_encode(['success' => true, 'insights' => []]);
    exit;
}

/* ── Insight 1: Average transaction amount ── */
$amounts = array_map(fn($e) => floatval($e['amount'] ?? 0), $expenses);
$avgAmount = count($amounts) > 0 ? array_sum($amounts) / count($amounts) : 0;

if ($avgAmount > 0) {
    $insights[] = [
        'type'  => 'info',
        'icon'  => '📊',
        'title' => 'Average Transaction',
        'desc'  => sprintf(
            'Your average expense is ₹%s across %d transactions.',
            number_format($avgAmount, 2),
            count($expenses)
        )
    ];
}

/* ── Insight 2: Most expensive single transaction ── */
if (!empty($amounts)) {
    $maxAmount = max($amounts);
    $maxIdx    = array_search($maxAmount, $amounts);
    $maxExp    = $expenses[$maxIdx] ?? null;

    if ($maxExp && $maxAmount > 0) {
        $insights[] = [
            'type'  => 'warning',
            'icon'  => '💳',
            'title' => 'Largest Transaction',
            'desc'  => sprintf(
                'Your single largest expense is ₹%s on "%s" (%s).',
                number_format($maxAmount, 2),
                htmlspecialchars($maxExp['description'] ?? $maxExp['category'] ?? 'Unknown'),
                $maxExp['date'] ?? 'N/A'
            )
        ];
    }
}

/* ── Insight 3: Daily spending rate ── */
if (!empty($expenses)) {
    // Find date range
    $dates = array_filter(array_map(fn($e) => $e['date'] ?? null, $expenses));
    if (!empty($dates)) {
        sort($dates);
        $firstDate = new DateTime($dates[0]);
        $today     = new DateTime();
        $daysDiff  = max($today->diff($firstDate)->days, 1);
        $totalAmt  = array_sum($amounts);
        $dailyRate = $totalAmt / $daysDiff;

        $insights[] = [
            'type'  => 'info',
            'icon'  => '📅',
            'title' => 'Daily Spending Rate',
            'desc'  => sprintf(
                'You spend approximately ₹%s per day based on your %d-day history.',
                number_format($dailyRate, 2),
                $daysDiff
            )
        ];
    }
}

/* ── Insight 4: Category count ── */
$uniqueCats = count(array_unique(array_column($expenses, 'category')));
if ($uniqueCats > 1) {
    $insights[] = [
        'type'  => 'info',
        'icon'  => '🗂️',
        'title' => 'Category Diversity',
        'desc'  => sprintf(
            'You spread spending across %d categories. A diverse budget often reflects balanced lifestyle choices.',
            $uniqueCats
        )
    ];
}

/* ── Insight 5: Budget efficiency ── */
if ($budget > 0 && $thisMonthTotal > 0) {
    $efficiency = 100 - (($thisMonthTotal / $budget) * 100);
    if ($efficiency > 50) {
        $insights[] = [
            'type'  => 'success',
            'icon'  => '🏆',
            'title' => 'Excellent Budget Efficiency',
            'desc'  => sprintf(
                'Server analysis: You still have %.1f%% of your budget left. You\'re in great financial shape this month!',
                $efficiency
            )
        ];
    }
}

/* ────────────────────────────────────
   RESPONSE
   ──────────────────────────────────── */
echo json_encode([
    'success'  => true,
    'insights' => $insights,
    'meta'     => [
        'generated_at' => date('c'),
        'count'        => count($insights)
    ]
]);
