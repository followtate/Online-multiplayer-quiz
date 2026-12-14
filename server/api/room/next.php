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
if ($room['host_id'] !== $user['id']) fail(403, 'Только хост может переключить вопрос');
if ($room['status'] !== 'playing') fail(409, 'Игра не идёт');

// сколько всего вопросов
$stq = $pdo->prepare('SELECT COUNT(*) AS c FROM questions WHERE quiz_id = ?');
$stq->execute([$room['quiz_id']]);
$total = (int)$stq->fetch()['c'];

$nextIndex = (int)$room['current_question_index'] + 1;

if ($nextIndex >= $total) {
    // --- завершение игры: записываем попытки каждому игроку ---
    $playersSt = $pdo->prepare(
        'SELECT id, user_id, name, score FROM players WHERE room_code = ?'
    );
    $playersSt->execute([$code]);
    $players = $playersSt->fetchAll();

    $quizTitleSt = $pdo->prepare('SELECT title FROM quizzes WHERE id = ?');
    $quizTitleSt->execute([$room['quiz_id']]);
    $quizTitle = $quizTitleSt->fetch()['title'] ?? 'Квиз';

    $pdo->beginTransaction();
    try {
        // фиксируем раскрытие последнего вопроса (если ещё нет)
        $insRev = $pdo->prepare(
            'INSERT IGNORE INTO question_reveals (room_code, question_index) VALUES (?, ?)'
        );
        $insRev->execute([$code, (int)$room['current_question_index']]);

        // попытки
        $insAtt = $pdo->prepare(
            'INSERT INTO attempts (id, user_id, quiz_id, quiz_title, score, max_score, mode, room_code)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        foreach ($players as $p) {
            $insAtt->execute([
                uuid_v4(),
                $p['user_id'],
                $room['quiz_id'],
                $quizTitle,
                (int)$p['score'],
                $total,
                'online',
                $code,
            ]);
        }

        $upd = $pdo->prepare("UPDATE rooms SET status = 'finished' WHERE code = ?");
        $upd->execute([$code]);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        fail(500, 'Не удалось завершить игру');
    }

    respond(['ok' => true, 'finished' => true]);
}

// --- переход к следующему вопросу ---
$pdo->beginTransaction();
try {
    // фиксируем раскрытие текущего (если ещё не)
    $insRev = $pdo->prepare(
        'INSERT IGNORE INTO question_reveals (room_code, question_index) VALUES (?, ?)'
    );
    $insRev->execute([$code, (int)$room['current_question_index']]);

    $upd = $pdo->prepare(
        'UPDATE rooms
         SET current_question_index = ?, question_started_at = NOW()
         WHERE code = ?'
    );
    $upd->execute([$nextIndex, $code]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fail(500, 'Не удалось переключить вопрос');
}

respond(['ok' => true, 'finished' => false]);