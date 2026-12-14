<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$input = json_input();
$name     = trim((string)($input['name'] ?? ''));
$email    = trim((string)($input['email'] ?? ''));
$password = (string)($input['password'] ?? '');

if ($name === '' || mb_strlen($name) > 64) {
    fail(422, 'Укажи имя (до 64 символов)');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail(422, 'Некорректный email');
}
if (mb_strlen($password) < 6) {
    fail(422, 'Пароль должен быть не короче 6 символов');
}

// проверка уникальности
$st = $pdo->prepare('SELECT id FROM users WHERE email = ?');
$st->execute([$email]);
if ($st->fetch()) {
    fail(409, 'Пользователь с таким email уже существует');
}

$id   = uuid_v4();
$hash = password_hash($password, PASSWORD_DEFAULT);

$ins = $pdo->prepare(
    'INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)'
);
$ins->execute([$id, $name, $email, $hash]);

// автологин
$_SESSION['uid'] = $id;

respond([
    'user' => [
        'id'     => $id,
        'name'   => $name,
        'email'  => $email,
        'avatar' => null,
    ],
], 201);