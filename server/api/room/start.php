<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$input = json_input();
$code = strtoupper(trim((string)($input['code'] ?? '')));
if ($code === '') fail(422, 'Не указан код комнаты');

$st = $pdo->prepare('SELECT * FROM rooms WHERE code = ?');
$st->execute([$code]);
$room = $st->fetch();
if (!$room) fail(404, 'Комната не найдена');
if ($room['host_id'] !== $user['id']) fail(403, 'Только хост может начать игру');
if ($room['status'] !== 'lobby') fail(409, 'Игра уже начата');

$stq = $pdo->prepare('SELECT COUNT(*) AS c FROM questions WHERE quiz_id = ?');
$stq->execute([$room['quiz_id']]);
$qCount = (int)$stq->fetch()['c'];
if ($qCount === 0) fail(422, 'В квизе нет вопросов');

$upd = $pdo->prepare(
    "UPDATE rooms
     SET status = 'playing', current_question_index = 0, question_started_at = NOW()
     WHERE code = ?"
);
$upd->execute([$code]);

respond(['ok' => true]);