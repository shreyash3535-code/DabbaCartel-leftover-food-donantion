<?php
header('Location: mybookings.html');
exit;
?>


$user_id = current_user_id($conn);


/* ================= COUNTS ================= */

$upcomingCount = 0;
$completedCount = 0;
$cancelledCount = 0;


$bookings = [];

/* ================= FETCH BOOKINGS ================= */

if (table_exists($conn, 'bookings') && table_exists($conn, 'food_listings') && table_exists($conn, 'users')) {
    $sql = "SELECT
                b.id,
                b.status,
                b.pickup_instructions,
                b.booking_date,
                f.food_name,
                f.category,
                f.people_count,
                f.location,
                f.food_image,
                u.name AS ngo_name
            FROM bookings b
            JOIN food_listings f ON b.food_id = f.id
            JOIN users u ON b.ngo_id = u.id
            WHERE b.user_id = ?
            ORDER BY b.booking_date DESC";

    $stmt = mysqli_prepare($conn, $sql);

    if ($stmt) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);

        while ($row = mysqli_fetch_assoc($result)) {
            $bookings[] = $row;

            if ($row['status'] == 'Confirmed') {
                $upcomingCount++;
            } elseif ($row['status'] == 'Completed') {
                $completedCount++;
            } elseif ($row['status'] == 'Cancelled') {
                $cancelledCount++;
            }
        }
    }
}

?>


<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>My Bookings - DabbaCartel</title>


    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">


    <link rel="stylesheet"
          href="mybookings.css">

    <link rel="stylesheet" href="../shared-layout.css">
<link rel="stylesheet" href="../pinterest-theme.css">

</head>


<body>


<!-- ================= SIDEBAR ================= -->

<aside class="sidebar">

    <div class="logo-section">

        <div class="logo-icon">
            <img src="../dabba-cartel-brand-logo.png" alt="DabbaCartel Logo">
        </div>

        <div class="logo-text">

            <h2>DabbaCartel</h2>

            <p>No food waste,Just Goodness</p>

        </div>

    </div>


    <nav class="sidebar-menu">

        <a href="../Dashboard/dashboard.php" class="menu-item">
            <i class="fa-solid fa-house"></i>
            <span>Dashboard</span>
        </a>

        <a href="../listfood/listfood.html" class="menu-item">
            <i class="fa-solid fa-circle-plus"></i>
            <span>List food</span>
        </a>

        <a href="../foodlistings/food-listings.php" class="menu-item">
            <i class="fa-solid fa-bowl-food"></i>
            <span>Food Listings</span>
        </a>

        <a href="../mylisting/my-listings.php" class="menu-item">
            <i class="fa-solid fa-cube"></i>
            <span>My Listings</span>
        </a>

        <a href="mybookings.php" class="menu-item active" aria-current="page">
            <i class="fa-solid fa-box-open"></i>
            <span>My Bookings</span>
        </a>

        <a href="../messages/messages.php" class="menu-item">
            <i class="fa-regular fa-comment"></i>
            <span>Messages</span>
        </a>

        <a href="../profile/profile.php" class="menu-item">
            <i class="fa-regular fa-user"></i>
            <span>Profile</span>
        </a>

        <a href="../Login/logout.php" class="menu-item logout">
            <i class="fa-solid fa-right-from-bracket"></i>
            <span>Logout</span>
        </a>

    </nav>

</aside>


<!-- ================= MAIN ================= -->

<main class="main-content">


<header class="top-header">

    <button class="menu-btn" id="menuBtn">
        <i class="fa-solid fa-bars"></i>
    </button>


    <div class="page-heading">

        <h1>My Bookings</h1>

        <p>
            Track your food bookings and pickup
        </p>

    </div>


    <div class="header-right">

        <i class="fa-regular fa-bell notification"></i>

        <div class="profile-circle">
            <i class="fa-solid fa-user"></i>
        </div>

    </div>

</header>



<!-- ================= TABS ================= -->

<div class="booking-tabs">

    <button class="tab active"
            data-tab="active">

        Active
        (<?php echo $upcomingCount; ?>)

    </button>


    <button class="tab"
            data-tab="completed">

        Completed
        (<?php echo $completedCount; ?>)

    </button>


    <button class="tab"
            data-tab="cancelled">

        Cancelled
        (<?php echo $cancelledCount; ?>)

    </button>

</div>



<!-- ================= BOOKINGS ================= -->

<section class="booking-container">


<?php

if (count($bookings) == 0) {

    echo "<p>No bookings found.</p>";

}


foreach ($bookings as $booking):


$status = $booking['status'];


if ($status == "Confirmed") {

    $cardClass = "upcoming";

}

elseif ($status == "Completed") {

    $cardClass = "completed hidden";

}

else {

    $cardClass = "cancelled hidden";

}

?>


<div class="booking-card <?php echo $cardClass; ?>">


    <!-- TOP -->

    <div class="booking-top">


        <img
            src="<?php echo htmlspecialchars($booking['food_image']); ?>"
            class="food-image"
            alt="Food">


        <div class="food-information">


            <h2>

                <?php
                echo htmlspecialchars(
                    $booking['food_name']
                );
                ?>

            </h2>


            <p class="food-type">

                <?php
                echo htmlspecialchars(
                    $booking['category']
                );
                ?>

                ·

                <?php
                echo htmlspecialchars(
                    $booking['people_count']
                );
                ?>

                People

            </p>


            <p>

                <i class="fa-solid fa-location-dot"></i>

                <?php
                echo htmlspecialchars(
                    $booking['location']
                );
                ?>

            </p>


            <p>

                <i class="fa-regular fa-clock"></i>

                <?php
                echo htmlspecialchars(
                    $booking['booking_date']
                );
                ?>

            </p>


        </div>



        <!-- STATUS -->

        <?php if ($status == "Confirmed"): ?>

            <div class="booking-status">
                Confirmed
            </div>

        <?php elseif ($status == "Completed"): ?>

            <div class="completed-status">
                Completed
            </div>

        <?php else: ?>

            <div class="cancelled-status">
                Cancelled
            </div>

        <?php endif; ?>


        <!-- MENU -->

        <button class="more-btn">

            <i class="fa-solid fa-ellipsis-vertical"></i>

        </button>


    </div>



    <?php if ($status == "Confirmed"): ?>


    <div class="booking-divider"></div>


    <!-- NGO -->

    <div class="ngo-section">


        <div class="ngo-title">

            NGO/Volunteer

        </div>


        <div class="ngo-details">


            <div class="ngo-logo">

                <i class="fa-solid fa-hands-holding-circle"></i>

            </div>


            <div>

                <h3>

                    <?php
                    echo htmlspecialchars(
                        $booking['ngo_name']
                    );
                    ?>

                </h3>


                <p class="rating">

                    ⭐ 4.8(108)

                </p>

            </div>


        </div>



        <!-- PICKUP -->

        <div class="pickup">

            <p>
                Pickup instructions
            </p>

            <span>

                <?php
                echo htmlspecialchars(
                    $booking['pickup_instructions']
                );
                ?>

            </span>

        </div>



        <!-- BUTTONS -->

        <div class="card-buttons">

            <button class="contact-btn">
                Contact
            </button>

            <button class="details-btn">
                View Details
            </button>

        </div>


    </div>


    <?php endif; ?>


</div>


<?php endforeach; ?>


</section>


</main>


<script src="../shared-layout.js"></script>
<script src="mybookings.js"></script>


</body>

</html>