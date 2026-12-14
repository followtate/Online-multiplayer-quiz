<?php
require __DIR__ . '/../lib/db.php';

// Разрешаем только GET (и HEAD).
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)) {
    fail(405, 'Метод не разрешён');
}

$u = current_user($pdo);

respond([
    'user' => $u ? [
        'id'     => $u['id'],
        'name'   => $u['name'],
        'email'  => $u['email'],
        'avatar' => $u['avatar'],
    ] : null,
]);