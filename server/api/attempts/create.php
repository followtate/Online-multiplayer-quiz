<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$input = json_input();

$quizId = trim((string)($input['quizId'] ?? ''));
$answers = $input['answers'] ?? null;

if ($quizId === '') fail(422, 'Не указан quizId');
if (!is_array($answers)) fail(422, 'Нет ответов');

// --- квиз ---
$stq = $pdo->prepare('SELECT id, title FROM quizzes WHERE id = ?');
$stq->execute([$quizId]);
$quiz = $stq->fetch();
if (!$quiz) fail(404, 'Квиз не найден');

// --- вопросы и правильные ответы ---
$st = $pdo->prepare(
    'SELECT q.id AS question_id, o.id AS correct_option_id
     FROM questions q
     LEFT JOIN options o ON o.question_id = q.id AND o.is_correct = 1
     WHERE q.quiz_id = ?
     ORDER BY q.position ASC'
);
$st->execute([$quizId]);
$rows = $st->fetchAll();

if (!$rows) fail(422, 'В квизе нет вопросов');

$score = 0;
$maxScore = count($rows);
$breakdown = [];

foreach ($rows as $r) {
    $qId = $r['question_id'];
    $correct = $r['correct_option_id'];
    $selected = $answers[$qId] ?? null;
    $selected = $selected !== null ? (string)$selected : null;

    // проверяем, что выбранный вариант принадлежит этому вопросу
    $isCorrect = false;
    if ($selected !== null) {
        $chk = $pdo->prepare(
            'SELECT is_correct FROM options WHERE id = ? AND question_id = ?'
        );
        $chk->execute([$selected, $qId]);
        $opt = $chk->fetch();
        if (!$opt) {
            $selected = null; // чужой/несуществующий вариант игнорируем
        } else {
            $isCorrect = ((int)$opt['is_correct'] === 1);
        }
    }

    if ($isCorrect) $score++;

    $breakdown[] = [
        'questionId'       => $qId,
        'selectedOptionId' => $selected,
        'correctOptionId'  => $correct,
        'isCorrect'        => $isCorrect,
    ];
}

// --- сохраняем попытку ---
$attemptId = uuid_v4();
$ins = $pdo->prepare(
    'INSERT INTO attempts (id, user_id, quiz_id, quiz_title, score, max_score, mode)
     VALUES (?, ?, ?, ?, ?, ?, ?)'
);
$ins->execute([
    $attemptId, $user['id'], $quiz['id'], $quiz['title'],
    $score, $maxScore, 'solo',
]);

respond([
    'attempt' => [
        'id'        => $attemptId,
        'quizId'    => $quiz['id'],
        'quizTitle' => $quiz['title'],
        'score'     => $score,
        'maxScore'  => $maxScore,
        'mode'      => 'solo',
        'createdAt' => date('c'),
    ],
    'breakdown' => $breakdown,
], 201);