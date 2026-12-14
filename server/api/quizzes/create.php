<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$user = require_user($pdo);
$input = json_input();

$title       = trim((string)($input['title'] ?? ''));
$description = trim((string)($input['description'] ?? ''));
$category    = trim((string)($input['category'] ?? ''));
$difficulty  = trim((string)($input['difficulty'] ?? ''));
$timePer     = (int)($input['timePerQuestion'] ?? 15);
$questions   = $input['questions'] ?? null;

if ($title === '' || mb_strlen($title) > 255) {
    fail(422, 'Укажи название (до 255 символов)');
}
if ($timePer < 1 || $timePer > 300) {
    fail(422, 'Время на вопрос должно быть от 1 до 300 секунд');
}
if (!is_array($questions) || count($questions) === 0) {
    fail(422, 'Добавь хотя бы один вопрос');
}
if (count($questions) > 200) {
    fail(422, 'Слишком много вопросов (максимум 200)');
}

// валидация вопросов
foreach ($questions as $i => $q) {
    $n = $i + 1;
    $qt = trim((string)($q['text'] ?? ''));
    $opts = $q['options'] ?? null;
    if ($qt === '') fail(422, "Вопрос {$n}: пустой текст");
    if (!is_array($opts) || count($opts) < 2) {
        fail(422, "Вопрос {$n}: нужно минимум 2 варианта");
    }
    if (count($opts) > 10) {
        fail(422, "Вопрос {$n}: слишком много вариантов (максимум 10)");
    }
    $correctCount = 0;
    foreach ($opts as $o) {
        if (trim((string)($o['text'] ?? '')) === '') {
            fail(422, "Вопрос {$n}: пустой вариант");
        }
        if (!empty($o['isCorrect'])) $correctCount++;
    }
    if ($correctCount !== 1) {
        fail(422, "Вопрос {$n}: отметь ровно один правильный вариант");
    }
}

$quizId = 'user-' . uuid_v4();

$pdo->beginTransaction();
try {
    $insQ = $pdo->prepare(
        'INSERT INTO quizzes (id, title, description, category, difficulty, icon, time_per_question, owner_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $insQ->execute([
        $quizId, $title, $description ?: null, $category ?: null,
        $difficulty ?: null, '📝', $timePer, $user['id'],
    ]);

    $insQuestion = $pdo->prepare(
        'INSERT INTO questions (id, quiz_id, text, position) VALUES (?, ?, ?, ?)'
    );
    $insOption = $pdo->prepare(
        'INSERT INTO options (id, question_id, text, is_correct, position) VALUES (?, ?, ?, ?, ?)'
    );

    foreach ($questions as $qi => $q) {
        $qId = 'q-' . uuid_v4();
        $insQuestion->execute([$qId, $quizId, trim((string)$q['text']), $qi]);
        foreach ($q['options'] as $oi => $o) {
            $insOption->execute([
                'o-' . uuid_v4(),
                $qId,
                trim((string)$o['text']),
                !empty($o['isCorrect']) ? 1 : 0,
                $oi,
            ]);
        }
    }

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fail(500, 'Не удалось сохранить квиз');
}

respond(['id' => $quizId], 201);