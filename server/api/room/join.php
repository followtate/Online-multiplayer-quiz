<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$input = json_input();

$code = strtoupper(trim((string)($input['code'] ?? '')));
if ($code === '') {
    fail(422, 'Укажи код комнаты');
}

$st = $pdo->prepare('SELECT code, status FROM rooms WHERE code = ?');
$st->execute([$code]);
$room = $st->fetch();
if (!$room) {
    fail(404, 'Комната не найдена');
}
if ($room['status'] === 'finished') {
    fail(409, 'Игра в этой комнате уже завершена');
}

// уже в комнате?
$chk = $pdo->prepare(
    'SELECT id FROM players WHERE room_code = ? AND user_id = ?'
);
$chk->execute([$code, $user['id']]);
$existing = $chk->fetch();

if ($existing) {
    $upd = $pdo->prepare('UPDATE players SET last_seen = NOW() WHERE id = ?');
    $upd->execute([$existing['id']]);
} else {
    // если игра уже идёт — новые игроки могут зайти? разрешаем только в лобби
    if ($room['status'] !== 'lobby') {
        fail(409, 'Игра уже началась — подключиться нельзя');
    }
    $ins = $pdo->prepare(
        'INSERT INTO players (id, room_code, user_id, name) VALUES (?, ?, ?, ?)'
    );
    $ins->execute([uuid_v4(), $code, $user['id'], $user['name']]);
}

respond(['code' => $code]);