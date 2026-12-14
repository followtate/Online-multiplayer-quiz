<?php
/**
 * Сид: демо-пользователь + квизы из quizzes.json.
 * Запуск: php seed.php  (или открыть в браузере один раз, потом удалить).
 * Идемпотентно: повторный запуск не создаёт дубли.
 */
require __DIR__ . '/../api/lib/db.php';

// ---------- Демо-пользователь ----------
$DEMO_EMAIL = 'demo@example.com';
$DEMO_PASS  = 'password123';
$DEMO_NAME  = 'Demo User';

$st = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$st->execute([$DEMO_EMAIL]);
$demo = $st->fetch();

if (!$demo) {
    $demoId = uuid_v4();
    $ins = $pdo->prepare(
        'INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)'
    );
    $ins->execute([$demoId, $DEMO_NAME, $DEMO_EMAIL, password_hash($DEMO_PASS, PASSWORD_DEFAULT)]);
    $demoId = $demoId;
    echo "Created demo user\n";
} else {
    $demoId = $demo['id'];
    // гарантируем, что пароль демо актуален
    $upd = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    $upd->execute([password_hash($DEMO_PASS, PASSWORD_DEFAULT), $demoId]);
    echo "Demo user exists\n";
}

// ---------- Квизы ----------
$jsonPath = __DIR__ . '/quizzes.json';
if (!is_file($jsonPath)) {
    fwrite(STDERR, "quizzes.json not found at {$jsonPath}\n");
    exit(1);
}
$quizzes = json_decode(file_get_contents($jsonPath), true);
if (!is_array($quizzes)) {
    fwrite(STDERR, "Invalid quizzes.json\n");
    exit(1);
}

$insQuiz = $pdo->prepare(
    'INSERT INTO quizzes
       (id, title, description, category, difficulty, duration, icon, tags, time_per_question, owner_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
     ON DUPLICATE KEY UPDATE
       title = VALUES(title),
       description = VALUES(description),
       category = VALUES(category),
       difficulty = VALUES(difficulty),
       duration = VALUES(duration),
       icon = VALUES(icon),
       tags = VALUES(tags),
       time_per_question = VALUES(time_per_question)'
);

$delQuestions = $pdo->prepare('DELETE FROM questions WHERE quiz_id = ?');
$insQuestion = $pdo->prepare(
    'INSERT INTO questions (id, quiz_id, text, position) VALUES (?, ?, ?, ?)'
);
$insOption = $pdo->prepare(
    'INSERT INTO options (id, question_id, text, is_correct, position) VALUES (?, ?, ?, ?, ?)'
);

$pdo->beginTransaction();
try {
    $qCount = 0;
    $qstCount = 0;
    $optCount = 0;

    foreach ($quizzes as $q) {
        $id = $q['id'] ?? null;
        if (!$id) continue;

        $tags = isset($q['tags']) ? json_encode($q['tags'], JSON_UNESCAPED_UNICODE) : null;

        $insQuiz->execute([
            $id,
            $q['title'] ?? '',
            $q['description'] ?? null,
            $q['category'] ?? null,
            $q['difficulty'] ?? null,
            $q['duration'] ?? null,
            $q['icon'] ?? null,
            $tags,
            $q['timePerQuestion'] ?? 15,
        ]);
        $qCount++;

        // пересобираем вопросы/варианты (каскад удалит options)
        $delQuestions->execute([$id]);

        foreach (($q['questions'] ?? []) as $qi => $qst) {
            $qstId = $qst['id'] ?? null;
            if (!$qstId) continue;
            $insQuestion->execute([
                $qstId,
                $id,
                $qst['text'] ?? '',
                $qi,
            ]);
            $qstCount++;

            foreach (($qst['options'] ?? []) as $oi => $opt) {
                $optId = $opt['id'] ?? null;
                if (!$optId) continue;
                $insOption->execute([
                    $optId,
                    $qstId,
                    $opt['text'] ?? '',
                    !empty($opt['isCorrect']) ? 1 : 0,
                    $oi,
                ]);
                $optCount++;
            }
        }
    }

    // ---------- Демо-попытки ----------
    $attCount = 0;
    $delAttempts = $pdo->prepare('DELETE FROM attempts WHERE user_id = ? AND mode = ?');
    $delAttempts->execute([$demoId, 'solo']);

    $insAttempt = $pdo->prepare(
        'INSERT INTO attempts (id, user_id, quiz_id, quiz_title, score, max_score, mode, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );

    $now = time();
    $day = 24 * 60 * 60;
    $demoAttempts = [
        ['q1', 'Основы JavaScript', 2, 3, $now - 1 * $day],
        ['q2', 'Основы React',      2, 2, $now - 3 * $day],
        ['q3', 'Основы Node.js',    1, 2, $now - 7 * $day],
        ['q1', 'Основы JavaScript', 3, 3, $now - 14 * $day],
    ];
    foreach ($demoAttempts as [$quizId, $quizTitle, $score, $maxScore, $ts]) {
        $insAttempt->execute([
            uuid_v4(), $demoId, $quizId, $quizTitle,
            $score, $maxScore, 'solo', date('Y-m-d H:i:s', $ts),
        ]);
        $attCount++;
    }

    $pdo->commit();
    echo "Seeded: quizzes={$qCount}, questions={$qstCount}, options={$optCount}, demoAttempts={$attCount}\n";
} catch (Throwable $e) {
    $pdo->rollBack();
    fwrite(STDERR, "Seed failed: " . $e->getMessage() . "\n");
    exit(1);
}