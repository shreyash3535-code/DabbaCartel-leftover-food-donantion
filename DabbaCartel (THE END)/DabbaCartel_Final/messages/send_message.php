<?php

session_start();

include("../Login/config.php");


/* =========================================
   CHECK LOGIN
========================================= */

if (!isset($_SESSION['user_id']) && !isset($_SESSION['user'])) {

    echo "not_logged_in";

    exit();

}


$sender_id =
    current_user_id($conn);


$receiver_id =
    intval($_POST['receiver_id'] ?? 0);


$message =
    trim($_POST['message'] ?? "");


/* =========================================
   VALIDATION
========================================= */

if ($receiver_id <= 0) {

    echo "invalid_receiver";

    exit();

}


if ($message === "") {

    echo "empty_message";

    exit();

}


/* =========================================
   INSERT MESSAGE
========================================= */

$sql = "

INSERT INTO messages

(sender_id, receiver_id, message)

VALUES

(?, ?, ?)

";


$stmt =
    mysqli_prepare(
        $conn,
        $sql
    );

if (!$stmt) {
    echo "messages_unavailable";
    exit();
}

mysqli_stmt_bind_param(
    $stmt,
    "iis",
    $sender_id,
    $receiver_id,
    $message
);


if (mysqli_stmt_execute($stmt)) {

    echo "success";

}

else {

    echo "error";

}

?>
