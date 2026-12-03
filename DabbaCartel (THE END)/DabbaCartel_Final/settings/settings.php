<?php
header('Location: settings.html');
exit;
?>


$user_id = current_user_id($conn);


/* =========================================
   UPDATE NOTIFICATION SETTINGS
========================================= */

if ($_SERVER["REQUEST_METHOD"] == "POST") {


    $email_notifications =
        isset($_POST['email_notifications']) ? 1 : 0;


    $sms_notifications =
        isset($_POST['sms_notifications']) ? 1 : 0;


    $sql = "

        UPDATE users

        SET
            email_notifications = ?,
            sms_notifications = ?

        WHERE id = ?

    ";


    $stmt =
        mysqli_prepare(
            $conn,
            $sql
        );


    if ($stmt) {
        mysqli_stmt_bind_param($stmt, "iii", $email_notifications, $sms_notifications, $user_id);
        if (mysqli_stmt_execute($stmt)) {
            $message = "Settings updated successfully!";
        }
    }

}


/* =========================================
   GET CURRENT SETTINGS
========================================= */

$sql = "

    SELECT
        email_notifications,
        sms_notifications

    FROM users

    WHERE id = ?

";


$settings = [];

if (table_exists($conn, 'users')) {
    $stmt = mysqli_prepare($conn, $sql);

    if ($stmt) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $settings = mysqli_fetch_assoc($result) ?: [];
    }
}


/* =========================================
   DEFAULT VALUES
========================================= */

$email_notifications =
    $settings['email_notifications'] ?? 1;


$sms_notifications =
    $settings['sms_notifications'] ?? 1;

?>


<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Settings - DabbaCartel</title>


    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">


    <link rel="stylesheet"
          href="settings.css">

    <link rel="stylesheet" href="../shared-layout.css">
<link rel="stylesheet" href="../pinterest-theme.css">

</head>


<body>


<!-- ================= SIDEBAR ================= -->

<aside class="sidebar">


    <div class="logo-section">

        <div class="logo-icon">

            <img src="../dabba-cartel-brand-logo.png"
                 alt="DabbaCartel Logo">

        </div>


        <div>

            <h2>DabbaCartel</h2>

            <p>No food waste,Just Goodness</p>

        </div>

    </div>



    <nav class="sidebar-menu">


        <a href="../Dashboard/dashboard.php"
           class="menu-item">

            <i class="fa-solid fa-house"></i>

            <span>Dashboard</span>

        </a>


        <a href="../listfood/listfood.html"
           class="menu-item">

            <i class="fa-solid fa-circle-plus"></i>

            <span>List food</span>

        </a>


        <a href="../foodlistings/food-listings.php"
           class="menu-item">

            <i class="fa-solid fa-bowl-food"></i>

            <span>Food Listings</span>

        </a>


        <a href="../mylisting/my-listings.php"
           class="menu-item">

            <i class="fa-solid fa-cube"></i>

            <span>My Listings</span>

        </a>


        <a href="../mybooking/mybookings.php"
           class="menu-item">

            <i class="fa-solid fa-box-open"></i>

            <span>My Bookings</span>

        </a>


        <a href="../messages/messages.php"
           class="menu-item">

            <i class="fa-regular fa-comment"></i>

            <span>Messages</span>

        </a>


        <a href="../profile/profile.php"
           class="menu-item">

            <i class="fa-regular fa-user"></i>

            <span>Profile</span>

        </a>


        <a href="settings.php"
           class="menu-item active">

            <i class="fa-solid fa-gear"></i>

            <span>Settings</span>

        </a>


        <a href="../Login/logout.php"
           class="menu-item logout">

            <i class="fa-solid fa-right-from-bracket"></i>

            <span>Logout</span>

        </a>


    </nav>

</aside>



<!-- ================= MAIN ================= -->

<main class="main-content">


    <header class="topbar">


        <div class="welcome-section">


            <button class="menu-button">

                <i class="fa-solid fa-bars"></i>

            </button>


            <div>

                <h1>Settings</h1>

                <p>
                    Manage your preferences and account settings.
                </p>

            </div>


        </div>


        <div class="topbar-right">

            <div class="notification">

                <i class="fa-regular fa-bell"></i>

            </div>


            <div class="profile-image">

                <i class="fa-solid fa-user"></i>

            </div>

        </div>


    </header>



    <!-- ================= SETTINGS ================= -->

    <section class="settings-card">


        <?php

        if (isset($message)) {

            echo '<div style="
                background:#e8f5d0;
                color:#536000;
                padding:10px 15px;
                border-radius:8px;
                margin-bottom:20px;
                text-align:center;
            ">';

            echo htmlspecialchars($message);

            echo '</div>';

        }

        ?>



        <!-- ACCOUNT -->

        <h2 class="section-title">

            Account Settings

        </h2>


        <div class="settings-box">


            <a href="settings.php"
               class="setting-row">


                <div class="setting-left">

                    <i class="fa-solid fa-lock"></i>

                    <span>Change Password</span>

                </div>


                <i class="fa-solid fa-arrow-right arrow"></i>

            </a>



            <a href="#"
               class="setting-row"
               id="helpCentre">


                <div class="setting-left">

                    <i class="fa-solid fa-question"></i>

                    <span>Help Centre</span>

                </div>


            </a>


        </div>



        <!-- NOTIFICATIONS -->

        <h2 class="section-title notification-title">

            Notifications Settings

        </h2>


        <form method="POST"
              action="settings.php">


            <div class="settings-box notification-box">


                <!-- EMAIL -->

                <div class="notification-row">


                    <div>

                        <strong>
                            Email Notifications
                        </strong>

                        <p>
                            Receives update on your phone
                        </p>

                    </div>


                    <label class="switch">


                        <input
                            type="checkbox"
                            name="email_notifications"
                            <?php

                            if (
                                $email_notifications == 1
                            ) {

                                echo "checked";

                            }

                            ?>
                        >


                        <span class="slider"></span>


                    </label>


                </div>



                <!-- SMS -->

                <div class="notification-row">


                    <div>

                        <strong>
                            SMS Notifications
                        </strong>

                        <p>
                            Receives update on your phone
                        </p>

                    </div>


                    <label class="switch">


                        <input
                            type="checkbox"
                            name="sms_notifications"
                            <?php

                            if (
                                $sms_notifications == 1
                            ) {

                                echo "checked";

                            }

                            ?>
                        >


                        <span class="slider"></span>


                    </label>


                </div>


            </div>


            <button
                type="submit"
                class="save-settings">

                Save Notification Settings

            </button>


        </form>



        <!-- PRIVACY -->

        <h2 class="section-title privacy-title">

            Privacy & Security

        </h2>


        <div class="settings-box privacy-box">


            <a href="#"
               id="privacyPolicy">

                Privacy Policy

            </a>


            <a href="#"
               id="termsConditions">

                Terms & conditions

            </a>


        </div>


    </section>


</main>


<script src="settings.js"></script>


</body>

</html>