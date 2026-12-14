<?php
/**
 * Общие утилиты: сессия, PDO, JSON-ответы, проверка авторизации.
 * Подключается из всех эндпоинтов через require.
 */

// Стартуем сессию (cookie PHPSESSID, same-origin).
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        // 'secure' => true, // включить на проде (HTTPS)
    ]);
    session_start();
}

// JSON всегда.
header('Content-Type: application/json; charset=utf-8');

// -------- Конфигурация БД --------
// Локально — свои значения, на ByetHost — из панели.
// Можно переопределить переменными окружения.
$DB_HOST = getenv('DB_HOST') ?: 'localhost';
$DB_NAME = getenv('DB_NAME') ?: 'quiz';
$DB_USER = getenv('DB_USER') ?: 'root';
$DB_PASS = getenv('DB_PASS') ?: '';

try {
    $pdo = new PDO(
        "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]
    );
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connection failed']);
    exit;
}

// -------- Хелперы --------

/** Читает JSON-тело запроса. */
function json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** Отдаёт JSON и завершает скрипт. */
function respond($data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Ошибка в едином формате. */
function fail(int $code, string $message): void
{
    respond(['error' => $message], $code);
}

/** Текущий пользователь (из сессии) или null. */
function current_user(PDO $pdo): ?array
{
    if (empty($_SESSION['uid'])) {
        return null;
    }
    $st = $pdo->prepare(
        'SELECT id, name, email, avatar, created_at FROM users WHERE id = ?'
    );
    $st->execute([$_SESSION['uid']]);
    $u = $st->fetch();
    return $u ?: null;
}

/** Требует авторизации, иначе 401. */
function require_user(PDO $pdo): array
{
    $u = current_user($pdo);
    if (!$u) {
        fail(401, 'Не авторизован');
    }
    return $u;
}

/** UUID v4. */
function uuid_v4(): string
{
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

/** Короткий код комнаты (6 символов, без похожих 0/O/1/I). */
function room_code(): string
{
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $code = '';
    for ($i = 0; $i < 6; $i++) {
        $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
    }
    return $code;
}