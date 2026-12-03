<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: login.html');
    exit;
}

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($email === '' || $password === '') {
    die('Please provide email and password.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    die('Please enter a valid email address.');
}

if (!table_exists($conn, 'registration')) {
    die("Login error: the 'registration' table was not found in database 'user_module1'.");
}

$stmt = mysqli_prepare($conn,
    'SELECT id, username, email, password FROM registration WHERE email = ? LIMIT 1'
);

if (!$stmt) {
    die('Login query error: ' . mysqli_error($conn));
}

mysqli_stmt_bind_param($stmt, 's', $email);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);
mysqli_stmt_close($stmt);

if (!$user) {
    die('User Not Found. Please check your email or create an account.');
}

$storedPassword = (string)($user['password'] ?? '');
$validPassword = password_verify($password, $storedPassword);

// Support an old database containing a plain-text password, then upgrade it.
if (!$validPassword && hash_equals($storedPassword, $password)) {
    $validPassword = true;
    $newHash = password_hash($password, PASSWORD_DEFAULT);
    $update = mysqli_prepare($conn, 'UPDATE registration SET password = ? WHERE id = ?');
    if ($update) {
        $id = (int)$user['id'];
        mysqli_stmt_bind_param($update, 'si', $newHash, $id);
        mysqli_stmt_execute($update);
        mysqli_stmt_close($update);
    }
}

if (!$validPassword) {
    die('Wrong Password.');
}

session_regenerate_id(true);
$_SESSION['user'] = $user['username'];
$_SESSION['user_id'] = (int)$user['id'];
$_SESSION['email'] = $user['email'];

header('Location: ../Dashboard/dashboard.html');
exit;
?>
