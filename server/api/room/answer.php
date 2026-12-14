<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$input = json_input();

$code = strtoupper(trim((string)($input['code'] ?? '')));
$qIndex = isset($input['questionIndex']) ? (int)$input['questionIndex'] : -1;
$optionId = trim((string)($input['optionId'] ?? ''));

if ($code === '' || $qIndex < 0 || $optionId === '') {
    fail(422, 'Некорректные параметры ответа');
}

// --- комната ---
$st = $pdo->prepare('SELECT * FROM rooms WHERE code = ?');
$st->execute([$code]);
$room = $st->fetch();
if (!$room) fail(404, 'Комната не найдена');
if ($room['status'] !== 'playing') fail(409, 'Игра не идёт');
if ((int)$room['current_question_index'] !== $qIndex) {
    fail(409, 'Этот вопрос уже неактуален');
}

// --- игрок ---
$stp = $pdo->prepare(
    'SELECT id, score FROM players WHERE room_code = ? AND user_id = ?'
);
$stp->execute([$code, $user['id']]);
$player = $stp->fetch();
if (!$player) fail(403, 'Ты не участник этой комнаты');

// --- вопрос по индексу ---
$stq = $pdo->prepare(
    'SELECT id FROM questions WHERE quiz_id = ? ORDER BY position ASC LIMIT 1 OFFSET ?'
);
$stq->execute([$room['quiz_id'], $qIndex]);
$q = $stq->fetch();
if (!$q) fail(422, 'Вопрос не найден');

// --- проверяем вариант и правильность ---
$sto = $pdo->prepare(
    'SELECT id, is_correct FROM options WHERE id = ? AND question_id = ?'
);
$sto->execute([$optionId, $q['id']]);
$opt = $sto->fetch();
if (!$opt) fail(422, 'Вариант не принадлежит этому вопросу');

// --- уже отвечал? ---
$chk = $pdo->prepare(
    'SELECT id FROM answers WHERE room_code = ? AND player_id = ? AND question_index = ?'
);
$chk->execute([$code, $player['id'], $qIndex]);
if ($chk->fetch()) {
    fail(409, 'Ты уже ответил на этот вопрос');
}

// --- запись ответа ---
$isCorrect = (int)$opt['is_correct'] === 1 ? 1 : 0;

$pdo->beginTransaction();
try {
    $ins = $pdo->prepare(
        'INSERT INTO answers (room_code, player_id, question_index, option_id, is_correct)
         VALUES (?, ?, ?, ?, ?)'
    );
    $ins->execute([$code, $player['id'], $qIndex, $optionId, $isCorrect]);

    if ($isCorrect) {
        $upd = $pdo->prepare('UPDATE players SET score = score + 1 WHERE id = ?');
        $upd->execute([$player['id']]);
    }

    $updSeen = $pdo->prepare('UPDATE players SET last_seen = NOW() WHERE id = ?');
    $updSeen->execute([$player['id']]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fail(500, 'Не удалось сохранить ответ');
}

respond(['ok' => true]);