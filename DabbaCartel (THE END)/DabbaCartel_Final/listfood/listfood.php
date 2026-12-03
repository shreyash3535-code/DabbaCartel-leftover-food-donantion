<?php

session_start();

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

include("../Login/config.php");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: listfood.html");
    exit();
}

$user_id = $_SESSION['user_id'] ?? null;

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    /* Get form data */

    $food_name = $_POST['food_name'] ?? '';
    $category = $_POST['category'] ?? '';
    $quantity = $_POST['quantity'] ?? '';
    $expiry_time = $_POST['expiry'] ?? '';
    $notes = $_POST['description'] ?? '';

    $food_image = "";


    /* ================= IMAGE UPLOAD ================= */

    if (isset($_FILES['food_image']) && $_FILES['food_image']['error'] == 0) {

        $upload_folder = "uploads/";

        if (!is_dir($upload_folder)) {
            mkdir($upload_folder, 0777, true);
        }

        $file_name = time() . "_" . basename($_FILES['food_image']['name']);

        $file_path = $upload_folder . $file_name;

        if (move_uploaded_file(
            $_FILES['food_image']['tmp_name'],
            $file_path
        )) {

            $food_image = $file_path;
        }
    }


    /* ================= INSERT DATA ================= */

        $has_user_id_column = table_has_column($conn, 'food_listings', 'user_id');
        $sql = $has_user_id_column
            ? "INSERT INTO food_listings (user_id, food_name, category, quantity, expiry_time, notes, food_image) VALUES (?, ?, ?, ?, ?, ?, ?)"
            : "INSERT INTO food_listings (food_name, category, quantity, expiry_time, notes, food_image) VALUES (?, ?, ?, ?, ?, ?)";


    $stmt = mysqli_prepare($conn, $sql);


    /* Check if SQL prepared correctly */

    if (!$stmt) {

        die("SQL Prepare Error: " . mysqli_error($conn));

    }


    /* Bind values */

    if ($has_user_id_column) {
        mysqli_stmt_bind_param($stmt, "issssss", $user_id, $food_name, $category, $quantity, $expiry_time, $notes, $food_image);
    } else {
        mysqli_stmt_bind_param($stmt, "ssssss", $food_name, $category, $quantity, $expiry_time, $notes, $food_image);
    }


    /* Execute */

    if (mysqli_stmt_execute($stmt)) {
        mysqli_stmt_close($stmt);
        mysqli_close($conn);
        header("Location: ../Dashboard/dashboard.php?success=food_listed");
        exit();
    } else {
        die("SQL Execute Error: " . mysqli_stmt_error($stmt));
    }


    mysqli_stmt_close($stmt);
    mysqli_close($conn);

}

?>