<?php
require __DIR__ . '/../lib/db.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    fail(405, 'Метод не разрешён');
}

$id = isset($_GET['id']) ? trim((string)$_GET['id']) : '';
if ($id === '') {
    fail(422, 'Не указан id квиза');
}

// safe=1 — без правильных ответов (для комнат).
// Без safe — с isCorrect (для solo).
$safe = isset($_GET['safe']) && (string)$_GET['safe'] === '1';

// --- квиз ---
$st = $pdo->prepare('SELECT * FROM quizzes WHERE id = ?');
$st->execute([$id]);
$quiz = $st->fetch();
if (!$quiz) {
    fail(404, 'Квиз не найден');
}

$quiz['tags'] = $quiz['tags'] ? json_decode($quiz['tags'], true) : [];
if (!is_array($quiz['tags'])) {
    $quiz['tags'] = [];
}
$quiz['time_per_question'] = (int)$quiz['time_per_question'];

// --- вопросы ---
$stq = $pdo->prepare(
    'SELECT id, text, position FROM questions WHERE quiz_id = ? ORDER BY position ASC'
);
$stq->execute([$id]);
$questions = $stq->fetchAll();

// --- варианты (одним запросом на все вопросы) ---
$optionsByQuestion = [];

if ($questions) {
    $qIds = array_column($questions, 'id');
    $in = implode(',', array_fill(0, count($qIds), '?'));

    if ($safe) {
        $sto = $pdo->prepare(
            "SELECT id, question_id, text, position
             FROM options
             WHERE question_id IN ({$in})
             ORDER BY position ASC"
        );
    } else {
        $sto = $pdo->prepare(
            "SELECT id, question_id, text, is_correct, position
             FROM options
             WHERE question_id IN ({$in})
             ORDER BY position ASC"
        );
    }
    $sto->execute($qIds);

    foreach ($sto->fetchAll() as $o) {
        $qid = $o['question_id'];
        unset($o['question_id'], $o['position']);

        if (!$safe) {
            $o['isCorrect'] = (bool)$o['is_correct']; // camelCase для фронта
            unset($o['is_correct']);
        }

        $optionsByQuestion[$qid][] = $o;
    }
}

foreach ($questions as &$q) {
    $q['options'] = $optionsByQuestion[$q['id']] ?? [];
    unset($q['position']);
}
unset($q);

$quiz['questions'] = $questions;

respond($quiz);