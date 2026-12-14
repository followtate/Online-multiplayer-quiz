<?php
require __DIR__ . '/../lib/db.php';

if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    fail(405, 'Метод не разрешён');
}

$sql = "
  SELECT
    q.id,
    q.title,
    q.description,
    q.category,
    q.difficulty,
    q.duration,
    q.icon,
    q.tags,
    q.time_per_question,
    (SELECT COUNT(*) FROM questions qq WHERE qq.quiz_id = q.id) AS question_count
  FROM quizzes q
  ORDER BY q.created_at DESC, q.id ASC
";

$rows = $pdo->query($sql)->fetchAll();

// tags хранится как JSON-строка — распаковываем в массив
foreach ($rows as &$r) {
    $r['tags'] = $r['tags'] ? json_decode($r['tags'], true) : [];
    if (!is_array($r['tags'])) $r['tags'] = [];
    $r['question_count'] = (int)$r['question_count'];
    $r['time_per_question'] = (int)$r['time_per_question'];
}
unset($r);

respond($rows);