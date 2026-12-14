<?php
require __DIR__ . '/../lib/db.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);

$st = $pdo->prepare(
    'SELECT id, quiz_id AS quizId, quiz_title AS quizTitle,
            score, max_score AS maxScore, mode,
            room_code AS roomCode, created_at AS createdAt
     FROM attempts
     WHERE user_id = ?
     ORDER BY created_at DESC'
);
$st->execute([$user['id']]);
$rows = $st->fetchAll();

foreach ($rows as &$r) {
    $r['score'] = (int)$r['score'];
    $r['maxScore'] = (int)$r['maxScore'];
}
unset($r);

respond($rows);