<?php
require_once __DIR__ . '/../Login/config.php';
$user_id = current_user_id($conn);
if ($user_id <= 0) { header('Location: ../Login/login.html'); exit(); }
$food_id = (int)($_POST['food_id'] ?? 0);
if ($food_id <= 0) { header('Location: food-listings.php'); exit(); }

mysqli_begin_transaction($conn);
try {
    $stmt = mysqli_prepare($conn, "SELECT id,user_id,status,expiry_time FROM food_listings WHERE id=? FOR UPDATE");
    mysqli_stmt_bind_param($stmt, 'i', $food_id); mysqli_stmt_execute($stmt);
    $listing = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt)); mysqli_stmt_close($stmt);
    if (!$listing || (int)$listing['user_id'] === $user_id || $listing['status'] !== 'Available' || ($listing['expiry_time'] && strtotime($listing['expiry_time']) <= time())) throw new Exception('unavailable');

    $stmt = mysqli_prepare($conn, "SELECT id FROM bookings WHERE food_id=? AND status='Confirmed' LIMIT 1");
    mysqli_stmt_bind_param($stmt, 'i', $food_id); mysqli_stmt_execute($stmt);
    $existing = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt)); mysqli_stmt_close($stmt);
    if ($existing) throw new Exception('already');

    $stmt = mysqli_prepare($conn, "INSERT INTO bookings (food_id,user_id,ngo_id,status,pickup_instructions,booking_date,created_at) VALUES (?,?,?,'Completed','',NOW(),NOW())");
    mysqli_stmt_bind_param($stmt, 'iii', $food_id, $user_id, $listing['user_id']);
    if (!mysqli_stmt_execute($stmt)) throw new Exception('db');
    mysqli_stmt_close($stmt);

    // A successful acceptance moves the seller's listing to Completed.
    $stmt = mysqli_prepare($conn, "UPDATE food_listings SET status='Completed' WHERE id=? AND status='Available'");
    mysqli_stmt_bind_param($stmt, 'i', $food_id); mysqli_stmt_execute($stmt); mysqli_stmt_close($stmt);
    mysqli_commit($conn);
    header('Location: food-listings.php?booked=1'); exit();
} catch (Throwable $e) {
    mysqli_rollback($conn);
    header('Location: food-listings.php?booked=' . ($e->getMessage()==='already' ? 'already' : '0')); exit();
}
?>
