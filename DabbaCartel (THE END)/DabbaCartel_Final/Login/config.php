<?php
// DabbaCartel Database Configuration

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!function_exists('esc')) {
    function esc($val) {
        return htmlspecialchars(
            (string)($val ?? ''),
            ENT_QUOTES,
            'UTF-8'
        );
    }
}

// Database credentials for local XAMPP
$host = 'localhost';
$username = 'root';
$password = ''; // Default XAMPP password
$database = 'dabba_cartel';
$port = 3306;

mysqli_report(MYSQLI_REPORT_OFF);

$conn = mysqli_connect(
    $host,
    $username,
    $password,
    $database,
    $port
);

if (!$conn) {
    error_log(
        'DabbaCartel DB error: ' . mysqli_connect_error()
    );
    die('Database connection failed. Check your MySQL settings.');
}

mysqli_set_charset($conn, 'utf8mb4');

// Check whether a table exists
function table_exists($conn, $table) {
    $stmt = mysqli_prepare(
        $conn,
        'SHOW TABLES LIKE ?'
    );

    if (!$stmt) {
        return false;
    }

    mysqli_stmt_bind_param($stmt, 's', $table);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $exists = $result && mysqli_num_rows($result) > 0;
    mysqli_stmt_close($stmt);

    return $exists;
}

// Check whether a column exists
function table_has_column($conn, $table, $column) {
    $stmt = mysqli_prepare(
        $conn,
        'SELECT 1 FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = ?
         AND COLUMN_NAME = ?
         LIMIT 1'
    );

    if (!$stmt) {
        return false;
    }

    mysqli_stmt_bind_param($stmt, 'ss', $table, $column);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $exists = $result && mysqli_num_rows($result) > 0;
    mysqli_stmt_close($stmt);

    return $exists;
}

// Get the currently logged-in user's ID
function current_user_id($conn) {
    if (!empty($_SESSION['user_id'])) {
        return (int) $_SESSION['user_id'];
    }

    if (empty($_SESSION['user'])) {
        return 0;
    }

    if (table_exists($conn, 'registration')) {
        $stmt = mysqli_prepare(
            $conn,
            'SELECT id FROM registration
             WHERE username = ? LIMIT 1'
        );

        if ($stmt) {
            mysqli_stmt_bind_param(
                $stmt,
                's',
                $_SESSION['user']
            );
            mysqli_stmt_execute($stmt);
            $result = mysqli_stmt_get_result($stmt);
            $user = mysqli_fetch_assoc($result);
            mysqli_stmt_close($stmt);

            if ($user) {
                $_SESSION['user_id'] = (int) $user['id'];
                return (int) $user['id'];
            }
        }
    }

    return 0;
}
?>