<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: signup.html');
    exit;
}

$username = trim($_POST['username'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

if ($username === '' || $phone === '' || $email === '' || $password === '') {
    die('Please fill in all fields.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    die('Please enter a valid email address.');
}

if (strlen($password) < 6) {
    die('Password must be at least 6 characters.');
}

if (!table_exists($conn, 'registration')) {
    die("Signup error: the 'registration' table was not found in database 'user_module1'.");
}

$check = mysqli_prepare($conn, 'SELECT id FROM registration WHERE email = ? LIMIT 1');
mysqli_stmt_bind_param($check, 's', $email);
mysqli_stmt_execute($check);
$checkResult = mysqli_stmt_get_result($check);
$exists = mysqli_num_rows($checkResult) > 0;
mysqli_stmt_close($check);

if ($exists) {
    die('An account with this email already exists. Please login.');
}

$role = trim($_POST['role'] ?? 'Donor');
if (!in_array($role, ['Donor', 'Volunteer', 'NGO'])) {
    $role = 'Donor';
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$stmt = mysqli_prepare($conn,
    'INSERT INTO registration (username, phone, email, password, user_type) VALUES (?, ?, ?, ?, ?)'
);

if (!$stmt) {
    die('Signup query error: ' . mysqli_error($conn));
}

mysqli_stmt_bind_param($stmt, 'sssss', $username, $phone, $email, $passwordHash, $role);

if (!mysqli_stmt_execute($stmt)) {
    die('Signup error: ' . mysqli_stmt_error($stmt));
}

$userId = mysqli_insert_id($conn);
mysqli_stmt_close($stmt);

session_regenerate_id(true);
$_SESSION['user'] = $username;
$_SESSION['user_id'] = (int)$userId;
$_SESSION['email'] = $email;
$_SESSION['role'] = $role;

header('Location: ../Dashboard/dashboard.html');
exit;
?>
