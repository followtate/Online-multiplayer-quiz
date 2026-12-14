<?php
require __DIR__ . '/../lib/db.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$code = strtoupper(trim((string)($_GET['code'] ?? '')));
if ($code === '') fail(422, 'Не указан код комнаты');

// --- комната ---
$st = $pdo->prepare(
    'SELECT r.*, q.title AS quiz_title, q.time_per_question
     FROM rooms r
     JOIN quizzes q ON q.id = r.quiz_id
     WHERE r.code = ?'
);
$st->execute([$code]);
$room = $st->fetch();
if (!$room) fail(404, 'Комната не найдена');

// --- игрок ---
$stp = $pdo->prepare(
    'SELECT id, user_id, name, score FROM players WHERE room_code = ? AND user_id = ?'
);
$stp->execute([$code, $user['id']]);
$me = $stp->fetch();
if (!$me) fail(403, 'Ты не участник этой комнаты');

// обновляем last_seen
$updSeen = $pdo->prepare('UPDATE players SET last_seen = NOW() WHERE id = ?');
$updSeen->execute([$me['id']]);

// --- все игроки ---
$stAll = $pdo->prepare(
    'SELECT id, user_id, name, score FROM players WHERE room_code = ? ORDER BY score DESC, name ASC'
);
$stAll->execute([$code]);
$players = $stAll->fetchAll();
foreach ($players as &$p) {
    $p['score'] = (int)$p['score'];
    $p['userId'] = $p['user_id'];
    unset($p['user_id']);
}
unset($p);

$playersCount = count($players);

// --- хост ---
$hostSt = $pdo->prepare('SELECT host_id FROM rooms WHERE code = ?');
$hostSt->execute([$code]);
$hostId = $hostSt->fetch()['host_id'];

// --- общий ответ ---
$response = [
    'code'          => $code,
    'status'        => $room['status'],
    'quizId'        => $room['quiz_id'],
    'quizTitle'     => $room['quiz_title'],
    'host'          => ['id' => $hostId],
    'players'       => $players,
    'currentQuestionIndex' => (int)$room['current_question_index'],
];

// --- finished: просто лидерборд ---
if ($room['status'] === 'finished') {
    respond($response);
}

// --- lobby: без вопроса ---
if ($room['status'] === 'lobby') {
    respond($response);
}

// --- playing ---
$qIndex = (int)$room['current_question_index'];
$timePer = (int)$room['time_per_question'];

// всего вопросов
$stTotal = $pdo->prepare('SELECT COUNT(*) AS c FROM questions WHERE quiz_id = ?');
$stTotal->execute([$room['quiz_id']]);
$totalQuestions = (int)$stTotal->fetch()['c'];

$response['totalQuestions'] = $totalQuestions;

// вопрос по индексу
$stQ = $pdo->prepare(
    'SELECT id, text FROM questions WHERE quiz_id = ? ORDER BY position ASC LIMIT 1 OFFSET ?'
);
$stQ->execute([$room['quiz_id'], $qIndex]);
$question = $stQ->fetch();
if (!$question) fail(500, 'Вопрос не найден');

// варианты БЕЗ is_correct
$stO = $pdo->prepare(
    'SELECT id, text FROM options WHERE question_id = ? ORDER BY position ASC'
);
$stO->execute([$question['id']]);
$question['options'] = $stO->fetchAll();

// сколько уже ответили
$stAns = $pdo->prepare(
    'SELECT COUNT(*) AS c FROM answers WHERE room_code = ? AND question_index = ?'
);
$stAns->execute([$code, $qIndex]);
$answeredCount = (int)$stAns->fetch()['c'];

// время
$startedAt = $room['question_started_at'];
$elapsed = $startedAt ? max(0, time() - strtotime($startedAt)) : 0;
$timeLeft = max(0, $timePer - $elapsed);

// раскрыт ли вопрос
$stRev = $pdo->prepare(
    'SELECT 1 FROM question_reveals WHERE room_code = ? AND question_index = ?'
);
$stRev->execute([$code, $qIndex]);
$revealed = (bool)$stRev->fetch();

// если ещё не раскрыт — проверяем условия раскрытия:
// все ответили ИЛИ время истекло
if (!$revealed) {
    if ($answeredCount >= $playersCount || $timeLeft <= 0) {
        $insRev = $pdo->prepare(
            'INSERT IGNORE INTO question_reveals (room_code, question_index) VALUES (?, ?)'
        );
        $insRev->execute([$code, $qIndex]);
        $revealed = true;
        if ($timeLeft <= 0) $timeLeft = 0;
    }
}

$response['question'] = $question;
$response['answeredCount'] = $answeredCount;
$response['timeLeft'] = $timeLeft;
$response['revealed'] = $revealed;

// если раскрыт — отдаём правильный ответ и разбивку
if ($revealed) {
    $stCorrect = $pdo->prepare(
        'SELECT id FROM options WHERE question_id = ? AND is_correct = 1 LIMIT 1'
    );
    $stCorrect->execute([$question['id']]);
    $correct = $stCorrect->fetch();
    $response['correctOptionId'] = $correct ? $correct['id'] : null;

    $stBreak = $pdo->prepare(
        'SELECT a.player_id AS playerId, a.option_id AS optionId, a.is_correct AS isCorrect
         FROM answers a
         WHERE a.room_code = ? AND a.question_index = ?'
    );
    $stBreak->execute([$code, $qIndex]);
    $answers = $stBreak->fetchAll();
    foreach ($answers as &$a) {
        $a['isCorrect'] = (bool)$a['isCorrect'];
    }
    unset($a);
    $response['answers'] = $answers;
}

respond($response);