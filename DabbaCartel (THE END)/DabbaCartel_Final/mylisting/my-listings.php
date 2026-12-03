<?php
header('Location: my-listings.html');
exit;
?>


$user_id = current_user_id($conn);
$has_user_id_column = table_has_column($conn, 'food_listings', 'user_id');
$has_status_column = table_has_column($conn, 'food_listings', 'status');
$has_created_at_column = table_has_column($conn, 'food_listings', 'created_at');
$order_sql = $has_created_at_column ? " ORDER BY created_at DESC" : " ORDER BY id DESC";


/*
|--------------------------------------------------------------------------
| GET ACTIVE LISTINGS
|--------------------------------------------------------------------------
*/

$active_conditions = [];
if ($has_user_id_column) {
    $active_conditions[] = "user_id = ?";
}
if ($has_status_column) {
    $active_conditions[] = "status IN ('Available', 'Booked', 'Picked Up')";
}
$active_sql = "SELECT * FROM food_listings";
if ($active_conditions) {
    $active_sql .= " WHERE " . implode(" AND ", $active_conditions);
}
$active_sql .= $order_sql;

$stmt = mysqli_prepare($conn, $active_sql);

if ($has_user_id_column) {
    mysqli_stmt_bind_param($stmt, "i", $user_id);
}

mysqli_stmt_execute($stmt);

$active_result =
    mysqli_stmt_get_result($stmt);


/*
|--------------------------------------------------------------------------
| GET COMPLETED LISTINGS
|--------------------------------------------------------------------------
*/

$completed_conditions = [];
if ($has_user_id_column) {
    $completed_conditions[] = "user_id = ?";
}
if ($has_status_column) {
    $completed_conditions[] = "status = 'Completed'";
} else {
    $completed_conditions[] = "1 = 0";
}
$completed_sql = "SELECT * FROM food_listings WHERE " . implode(" AND ", $completed_conditions) . $order_sql;

$stmt2 = mysqli_prepare($conn, $completed_sql);

if ($has_user_id_column) {
    mysqli_stmt_bind_param($stmt2, "i", $user_id);
}

mysqli_stmt_execute($stmt2);

$completed_result =
    mysqli_stmt_get_result($stmt2);


/*
|--------------------------------------------------------------------------
| GET CANCELLED / EXPIRED LISTINGS
|--------------------------------------------------------------------------
*/

$cancelled_conditions = [];
if ($has_user_id_column) {
    $cancelled_conditions[] = "user_id = ?";
}
if ($has_status_column) {
    $cancelled_conditions[] = "status = 'Expired'";
} else {
    $cancelled_conditions[] = "1 = 0";
}
$cancelled_sql = "SELECT * FROM food_listings WHERE " . implode(" AND ", $cancelled_conditions) . $order_sql;

$stmt3 = mysqli_prepare($conn, $cancelled_sql);

if ($has_user_id_column) {
    mysqli_stmt_bind_param($stmt3, "i", $user_id);
}

mysqli_stmt_execute($stmt3);

$cancelled_result =
    mysqli_stmt_get_result($stmt3);


/*
|--------------------------------------------------------------------------
| COUNTS
|--------------------------------------------------------------------------
*/

$active_count =
    mysqli_num_rows($active_result);

$completed_count =
    mysqli_num_rows($completed_result);

$cancelled_count =
    mysqli_num_rows($cancelled_result);

?>

<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>My Listings - DabbaCartel</title>


    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">


    <link rel="stylesheet"
          href="my-listings.css">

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

            <p>No food waste, Just Goodness</p>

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


        <a href="my-listings.php"
           class="menu-item active">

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


    <!-- TOP BAR -->

    <header class="topbar">


        <div class="welcome-section">


            <button class="menu-button">

                <i class="fa-solid fa-bars"></i>

            </button>


            <div>

                <h1>My Listings</h1>

                <p>
                    Manage all your Food Listing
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



    <!-- ================= TABS ================= -->

    <div class="listing-tabs">


        <button class="tab active"
                data-tab="active">

            Active

            <span>
                (<?php echo $active_count; ?>)
            </span>

        </button>


        <button class="tab"
                data-tab="completed">

            Completed

            <span>
                (<?php echo $completed_count; ?>)
            </span>

        </button>


        <button class="tab"
                data-tab="cancelled">

            Cancelled

            <span>
                (<?php echo $cancelled_count; ?>)
            </span>

        </button>


    </div>



    <!-- ================= ACTIVE LISTINGS ================= -->

    <section class="listings-container">


        <?php if ($active_count > 0): ?>


            <?php while ($listing = mysqli_fetch_assoc($active_result)): ?>

                <?php
                $listing['image'] = $listing['image'] ?? $listing['food_image'] ?? '';
                $listing['pickup_address'] = $listing['pickup_address'] ?? $listing['location'] ?? 'Not provided';
                $listing['created_at'] = $listing['created_at'] ?? $listing['expiry_time'] ?? date('Y-m-d H:i:s');
                $listing['status'] = $listing['status'] ?? 'Available';
                ?>


                <div class="listing-card"
                     data-status="active">


                    <!-- IMAGE -->

                    <img
                        src="<?php

                        if (!empty($listing['image'])) {

                            echo 'uploads/' .
                                 htmlspecialchars($listing['image']);

                        } else {

                            echo 'images/default-food.jpg';

                        }

                        ?>"
                        class="food-image"
                        alt="Food">


                    <!-- DETAILS -->

                    <div class="listing-details">


                        <h2>

                            <?php

                            echo htmlspecialchars(
                                $listing['food_name']
                            );

                            ?>

                        </h2>


                        <p class="category">

                            <?php

                            echo htmlspecialchars(
                                $listing['category']
                            );

                            ?>

                            ·

                            <?php

                            echo htmlspecialchars(
                                $listing['quantity']
                            );

                            ?>

                        </p>


                        <p class="location">

                            <i class="fa-solid fa-location-dot"></i>

                            <?php

                            echo htmlspecialchars(
                                $listing['pickup_address']
                            );

                            ?>

                        </p>


                        <p class="date">

                            <i class="fa-regular fa-clock"></i>

                            Listed on

                            <?php

                            echo date(
                                "d M, g:i A",
                                strtotime(
                                    $listing['created_at']
                                )
                            );

                            ?>

                        </p>


                    </div>


                    <!-- ACTIONS -->

                    <div class="listing-actions">


                        <span class="status available">

                            <?php

                            echo htmlspecialchars(
                                $listing['status']
                            );

                            ?>

                        </span>


                        <div class="buttons">


                            <button
                                class="view-btn"
                                data-id="<?php echo $listing['id']; ?>">

                                View

                            </button>


                            <button
                                class="edit-btn"
                                data-id="<?php echo $listing['id']; ?>">

                                Edit

                            </button>


                            <button
                                class="more-btn"
                                data-id="<?php echo $listing['id']; ?>">

                                <i class="fa-solid fa-ellipsis-vertical"></i>

                            </button>


                        </div>


                    </div>


                </div>


            <?php endwhile; ?>


        <?php else: ?>


            <div class="empty-listings">

                <i class="fa-solid fa-box-open"></i>

                <h2>No Active Listings</h2>

                <p>
                    You haven't listed any food yet.
                </p>


                <a href="../listfood/listfood.html"
                   class="add-food-button">

                    <i class="fa-solid fa-plus"></i>

                    List Food

                </a>

            </div>


        <?php endif; ?>


    </section>



    <!-- ================= BOTTOM ================= -->

    <section class="bottom-message">

        <h2>
            Keep sharing, keep spreading smiles!
        </h2>

        <p>
            Your listing helps provide meals to those in need.
        </p>

    </section>


</main>



<script src="my-listings.js"></script>


</body>

</html>