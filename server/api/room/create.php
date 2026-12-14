<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$input = json_input();

$quizId = trim((string)($input['quizId'] ?? ''));
if ($quizId === '') {
    fail(422, 'Не указан quizId');
}

$st = $pdo->prepare('SELECT id FROM quizzes WHERE id = ?');
$st->execute([$quizId]);
if (!$st->fetch()) {
    fail(404, 'Квиз не найден');
}

// генерируем уникальный код
$code = null;
for ($i = 0; $i < 20; $i++) {
    $candidate = room_code();
    $chk = $pdo->prepare('SELECT code FROM rooms WHERE code = ?');
    $chk->execute([$candidate]);
    if (!$chk->fetch()) {
        $code = $candidate;
        break;
    }
}
if (!$code) {
    fail(500, 'Не удалось создать комнату, попробуй ещё раз');
}

$pdo->beginTransaction();
try {
    $ins = $pdo->prepare(
        'INSERT INTO rooms (code, host_id, quiz_id) VALUES (?, ?, ?)'
    );
    $ins->execute([$code, $user['id'], $quizId]);

    // хост тоже игрок
    $insP = $pdo->prepare(
        'INSERT INTO players (id, room_code, user_id, name) VALUES (?, ?, ?, ?)'
    );
    $insP->execute([uuid_v4(), $code, $user['id'], $user['name']]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fail(500, 'Не удалось создать комнату');
}

respond(['code' => $code], 201);