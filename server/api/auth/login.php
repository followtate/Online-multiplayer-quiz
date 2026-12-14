<?php
require __DIR__ . '/../lib/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Метод не разрешён');
}

$input = json_input();
$email    = trim((string)($input['email'] ?? ''));
$password = (string)($input['password'] ?? '');

if ($email === '' || $password === '') {
    fail(422, 'Укажи email и пароль');
}

$st = $pdo->prepare(
    'SELECT id, name, email, password_hash, avatar FROM users WHERE email = ?'
);
$st->execute([$email]);
$user = $st->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    fail(401, 'Неверный email или пароль');
}

$_SESSION['uid'] = $user['id'];

respond([
    'user' => [
        'id'     => $user['id'],
        'name'   => $user['name'],
        'email'  => $user['email'],
        'avatar' => $user['avatar'],
    ],
]);