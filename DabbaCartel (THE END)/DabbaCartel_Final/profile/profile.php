<?php
header('Location: profile.html');
exit;
?>


$user_id = current_user_id($conn);
$has_about_column = table_has_column($conn, 'users', 'about');


/* =========================================
   UPDATE PROFILE
========================================= */

if ($_SERVER["REQUEST_METHOD"] == "POST") {


    $name =
        trim($_POST['name'] ?? "");


    $email =
        trim($_POST['email'] ?? "");


    $phone =
        trim($_POST['phone'] ?? "");

    $about =
        trim($_POST['about'] ?? "");


    if (
        $name != "" &&
        $email != "" &&
        $phone != ""
    ) {


        $table = table_exists($conn, 'registration') ? 'registration' : 'users';
        $name_col = ($table === 'registration') ? 'username' : 'name';
        $sql = "UPDATE $table SET $name_col = ?, email = ?, phone = ?, about = ? WHERE id = ?";
        $stmt = mysqli_prepare($conn, $sql);
        if ($stmt) {
            mysqli_stmt_bind_param($stmt, "ssssi", $name, $email, $phone, $about, $user_id);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
            $_SESSION['user'] = $name;
        }
    }
}


/* =========================================
   GET USER INFORMATION
========================================= */

$about_select = $has_about_column ? 'about' : "'' AS about";
$sql = "SELECT id, name, email, phone, $about_select, mobile_verified, created_at FROM users WHERE id = ?";


$user = [
    'id' => $user_id,
    'name' => $_SESSION['user'] ?? 'User',
    'email' => '',
    'phone' => '',
    'about' => 'Food lover and believer in sharing is caring',
    'mobile_verified' => 0,
    'created_at' => date('Y-m-d H:i:s')
];

if (table_exists($conn, 'users')) {
    $stmt = mysqli_prepare($conn, $sql);

    if ($stmt) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $database_user = mysqli_fetch_assoc($result);

        if ($database_user) {
            $user = $database_user;
        }
    }
}


/* =========================================
   IF USER NOT FOUND
========================================= */

/* =========================================
   MEMBER DATE
========================================= */

$memberDate =
    date(
        "M Y",
        strtotime($user['created_at'])
    );

?>


<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Profile - DabbaCartel</title>


    <!-- Font Awesome -->

    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">


    <!-- CSS -->

    <link rel="stylesheet"
          href="profile.css">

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


        <a href="profile.php"
           class="menu-item active">

            <i class="fa-regular fa-user"></i>

            <span>Profile</span>

        </a>


        <a href="../settings/settings.php"
           class="menu-item">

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


    <!-- TOPBAR -->

    <header class="topbar">


        <div class="welcome-section">


            <button class="menu-button">

                <i class="fa-solid fa-bars"></i>

            </button>


            <div>

                <h1>Profile</h1>

                <p>
                    View and manage your personal information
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



    <!-- ================= PROFILE CARD ================= -->

    <section class="profile-card">


        <!-- PROFILE HEADER -->

        <div class="profile-header">


            <div class="profile-avatar">

                <i class="fa-solid fa-user"></i>

            </div>


            <div class="profile-title">


                <h2>

                    <?php

                    echo htmlspecialchars(
                        $user['name']
                    );

                    ?>

                </h2>


                <p>

                    Member since

                    <?php

                    echo $memberDate;

                    ?>

                </p>


                <span class="verified-member">

                    Verified member

                </span>


            </div>


        </div>



        <!-- ================= PROFILE FORM ================= -->

        <form method="POST"
              action="profile.php">


            <!-- FULL NAME -->

            <div class="profile-row">


                <div class="profile-label">

                    Full Name

                </div>


                <div class="profile-value">

                    <input
                        type="text"
                        name="name"
                        value="<?php
                        echo htmlspecialchars(
                            $user['name']
                        );
                        ?>"
                        class="profile-input">


                </div>


            </div>



            <!-- EMAIL -->

            <div class="profile-row">


                <div class="profile-label">

                    Email

                </div>


                <div class="profile-value">

                    <input
                        type="email"
                        name="email"
                        value="<?php
                        echo htmlspecialchars(
                            $user['email']
                        );
                        ?>"
                        class="profile-input">


                </div>


            </div>



            <!-- PHONE -->

            <div class="profile-row">


                <div class="profile-label">

                    Phone

                </div>


                <div class="profile-value">

                    <input
                        type="text"
                        name="phone"
                        value="<?php
                        echo htmlspecialchars(
                            $user['phone']
                        );
                        ?>"
                        class="profile-input">


                </div>


                <div class="phone-status">


                    <?php

                    if (
                        $user['mobile_verified'] == 1
                    ) {

                    ?>

                        <i class="fa-solid fa-check"></i>

                        Verified

                    <?php

                    } else {

                    ?>

                        Not Verified

                    <?php

                    }

                    ?>

                    <i class="fa-solid fa-chevron-down"></i>

                </div>


            </div>



            <!-- LOCATION -->

            <div class="profile-row">


                <div class="profile-label">

                    Location

                </div>


                <div class="profile-value">

                    Panvel, Maharashtra

                </div>


                <button
                    type="button"
                    class="edit-btn"
                    data-field="Location">

                    Edit

                </button>


            </div>



            <!-- WHO AM I -->

            <div class="profile-row">


                <div class="profile-label">

                    Who am I

                </div>


                <div class="profile-value">

                    Donor

                </div>


                <button
                    type="button"
                    class="edit-btn"
                    data-field="Who am I">

                    Edit

                </button>


            </div>



            <!-- ABOUT ME -->

            <div class="profile-row about-row">


                <div class="profile-label">

                    About Me

                </div>


                <div class="profile-value">
                    <textarea id="profile-about" name="about" class="profile-input about-input" rows="2" readonly aria-label="About Me" data-has-db-value="<?php echo $has_about_column ? 'true' : 'false'; ?>"><?php echo htmlspecialchars($user['about'] ?: 'Food lover and believer in sharing is caring', ENT_QUOTES, 'UTF-8'); ?></textarea>
                </div>


                <button
                    type="button"
                    class="edit-btn"
                    data-field="About Me">

                    Edit

                </button>


            </div>



            <!-- SAVE BUTTON -->

            <div class="save-container">


                <button
                    type="submit"
                    class="save-btn">

                    Save Changes

                </button>


            </div>


        </form>


    </section>


</main>


<script src="../store.js"></script>
<script src="profile.js"></script>


</body>

</html>