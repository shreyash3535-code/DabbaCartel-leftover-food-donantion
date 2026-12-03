<?php
session_start();

header('Location: dashboard.html');
exit();

$dashboard_stats = [
    'food_listings' => 0,
    'successful_donations' => 0,
    'meals_served' => 0,
    'people_helped' => 0
];
$database_config = __DIR__ . '/../Login/config.php';
if (is_file($database_config)) {
    require_once $database_config;
    $user_id = (int) ($_SESSION['user_id'] ?? 0);
    $month_start = date('Y-m-01 00:00:00');
    $next_month = date('Y-m-01 00:00:00', strtotime('first day of next month'));

    if ($user_id > 0 && isset($conn) && function_exists('table_exists') && function_exists('table_has_column') && table_exists($conn, 'food_listings')) {
        if (table_has_column($conn, 'food_listings', 'user_id') && table_has_column($conn, 'food_listings', 'created_at')) {
            $listing_stmt = mysqli_prepare($conn, 'SELECT COUNT(*) AS total FROM food_listings WHERE user_id = ? AND created_at >= ? AND created_at < ?');
            if ($listing_stmt) {
                mysqli_stmt_bind_param($listing_stmt, 'iss', $user_id, $month_start, $next_month);
                mysqli_stmt_execute($listing_stmt);
                $listing_result = mysqli_stmt_get_result($listing_stmt);
                $listing_row = $listing_result ? mysqli_fetch_assoc($listing_result) : null;
                $dashboard_stats['food_listings'] = (int) ($listing_row['total'] ?? 0);
                mysqli_stmt_close($listing_stmt);
            }
        }

        if (table_exists($conn, 'bookings') && table_has_column($conn, 'bookings', 'food_id') && table_has_column($conn, 'bookings', 'status') && table_has_column($conn, 'bookings', 'booking_date')) {
            $has_people_count = table_has_column($conn, 'food_listings', 'people_count');
            $has_quantity = table_has_column($conn, 'food_listings', 'quantity');
            $people_value_sql = $has_people_count ? 'MAX(f.people_count)' : '0';
            $meals_value_sql = $has_quantity ? 'MAX(CAST(f.quantity AS UNSIGNED))' : $people_value_sql;
            $donation_sql = "SELECT COUNT(*) AS donations, COALESCE(SUM(completed.people), 0) AS people, COALESCE(SUM(completed.meals), 0) AS meals FROM (SELECT f.id, $people_value_sql AS people, $meals_value_sql AS meals FROM bookings b JOIN food_listings f ON f.id = b.food_id WHERE f.user_id = ? AND b.status = 'Completed' AND b.booking_date >= ? AND b.booking_date < ? GROUP BY f.id) AS completed";
            $donation_stmt = mysqli_prepare($conn, $donation_sql);
            if ($donation_stmt) {
                mysqli_stmt_bind_param($donation_stmt, 'iss', $user_id, $month_start, $next_month);
                mysqli_stmt_execute($donation_stmt);
                $donation_result = mysqli_stmt_get_result($donation_stmt);
                $donation_row = $donation_result ? mysqli_fetch_assoc($donation_result) : null;
                $dashboard_stats['successful_donations'] = (int) ($donation_row['donations'] ?? 0);
                $dashboard_stats['meals_served'] = (int) ($donation_row['meals'] ?? 0);
                $dashboard_stats['people_helped'] = (int) ($donation_row['people'] ?? 0);
                mysqli_stmt_close($donation_stmt);
            }
        }
    }
}

$__dc_username = $_SESSION['user'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>DabbaCartel Dashboard</title>

    
    <link rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">

    
    <link rel="stylesheet" href="dashboard.css">
    <link rel="stylesheet" href="../shared-layout.css">
    <link rel="stylesheet" href="../pinterest-theme.css">
</head>

<body>


    <aside class="sidebar">

        <div class="logo-section">
            <div class="logo-icon">
        <img src="../dabba-cartel-brand-logo.png" alt="DabbaCartel Logo">
            </div>

            <div>
                <br>
                <h2>DabbaCartel</h2>
                <p>Cartel of Kindness, One Dabba at a Time</p>
            </div>
        </div>



        <nav class="sidebar-menu">

            <a href="dashboard.php" class="menu-item active">
                <i class="fa-solid fa-house"></i>
                <span>Dashboard</span>
            </a>

            <a href="../listfood/listfood.html" class="menu-item">
                <i class="fa-solid fa-circle-plus"></i>
                <span>List Food</span>
            </a>

            <a href="../foodlistings/food-listings.php" class="menu-item">
                <i class="fa-solid fa-bowl-food"></i>
                <span>Food Listings</span>
            </a>

            <a href="../mylisting/my-listings.php" class="menu-item">
                <i class="fa-solid fa-cube"></i>
                <span>My Listings</span>
            </a>

            <a href="../mybooking/mybookings.php" class="menu-item">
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

            <a href="../settings/settings.php" class="menu-item">
                <i class="fa-solid fa-gear"></i>
                <span>Settings</span>
            </a>

            <a href="../Login/logout.php" class="menu-item logout">
                <i class="fa-solid fa-right-from-bracket"></i>
                <span>Logout</span>
            </a>

        </nav>

    </aside>



 <main class="main-content">


<header class="topbar">

            <div class="welcome-section">

                <button class="menu-button">
                    <i class="fa-solid fa-bars"></i>
                </button>

                <div>
                    <h1>Welcome back, <?= htmlspecialchars($__dc_username, ENT_QUOTES, 'UTF-8') ?>! 👋</h1>

                    <p>
                        Together, let's reduce waste and feed more people.
                    </p>
                </div>

            </div>


            <div class="topbar-right">

                <div class="location">
                    <i class="fa-solid fa-location-dot"></i>

                    <span>Mumbai, Maharashtra</span>

                    <i class="fa-solid fa-chevron-down"></i>
                </div>

                <div class="notification">
                    <i class="fa-regular fa-bell"></i>
                </div>

                <div class="profile-image">
                    <i class="fa-solid fa-user"></i>
                </div>

            </div>

        </header>

        <!-- Role Personalized Hero Banner -->
        <div id="roleHeroBanner"></div>

        <section class="stats-container">

            <!-- Card 1 -->

            <div class="stat-card">

                <div class="stat-icon green">
                    <i class="fa-solid fa-bowl-food"></i>
                </div>

                <div class="stat-info">
                    <h2><?php echo number_format($dashboard_stats['food_listings']); ?></h2>
                    <p>Food Listing This<br>Month</p>
                </div>

            </div>


            <div class="stat-card">

                <div class="stat-icon orange">
                    <i class="fa-solid fa-hand-holding-heart"></i>
                </div>

                <div class="stat-info">
                    <h2><?php echo number_format($dashboard_stats['successful_donations']); ?></h2>
                    <p>Successful Donation<br>This Month</p>
                </div>

            </div>


            <div class="stat-card">

                <div class="stat-icon blue">
                    <i class="fa-solid fa-people-group"></i>
                </div>

                <div class="stat-info">
                    <h2><?php echo number_format($dashboard_stats['meals_served']); ?></h2>
                    <p>Meals Served<br>This Month</p>
                </div>

            </div>

            <div class="stat-card">

                <div class="stat-icon light-green">
                    <i class="fa-solid fa-leaf"></i>
                </div>

                <div class="stat-info">
                    <h2><?php echo number_format($dashboard_stats['people_helped']); ?></h2>
                    <p>People Helped<br>This Month</p>
                </div>

            </div>

        </section>


        <section class="dashboard-grid">

            <div class="dashboard-card recent-listings">

                <div class="card-header">

                    <h2>Recent Food Listings</h2>

                    <a href="../mylisting/my-listings.php">View All</a>

                </div>


                <a href="../listfood/listfood.html" class="empty-listing" aria-label="List new food">

                    <div class="plus-circle">
                        <i class="fa-solid fa-plus"></i>
                    </div>

                    <h3>List New Food</h3>

                </a>

            </div>


            <div class="dashboard-card nearby-requests">

                <div class="card-header">

                    <h2>Nearby Requests</h2>

                    <a href="../mybooking/mybookings.php">View Requests</a>

                </div>

                <div class="map-container">
                
                 <div id="map" style="width:100%; height:350px;"></div>
    
                </div>


                <div class="request-item">

                    <div class="ngo-icon">
                        <i class="fa-solid fa-location-dot"></i>
                    </div>

                    <div class="ngo-details">

                        <h3>PROUDINDIAN</h3>

                        <p>NGO</p>

                        <span>⭐ 4.8 (108)</span>

                    </div>

                    <div class="request-right">

                        <p>2.8 km away</p>

                        <button>View Request</button>

                    </div>

                </div>

            </div>


            <div class="dashboard-card recent-activity">

                <div class="card-header">

                    <h2>Recent Activity</h2>

                    <a href="../mybooking/mybookings.php">View All</a>

                </div>


                <div class="activity-empty">

                    <i class="fa-regular fa-clock"></i>

                    <p>No recent activity</p>

                </div>

            </div>


            <div class="dashboard-card quick-actions">

                <div class="card-header">

                    <h2>Quick Actions</h2>

                </div>


                <div class="actions-grid">

                    <a href="../listfood/listfood.html" class="action">

                        <div class="action-icon green">
                            <i class="fa-solid fa-circle-plus"></i>
                        </div>

                        <span>List Food</span>

                    </a>


                    <a href="../mybooking/mybookings.php" class="action">

                        <div class="action-icon blue">
                            <i class="fa-solid fa-cube"></i>
                        </div>

                        <span>My Bookings</span>

                    </a>


                    <a href="../messages/messages.php" class="action">

                        <div class="action-icon light-blue">
                            <i class="fa-regular fa-comment"></i>
                        </div>

                        <span>Messages</span>

                    </a>


                    <a href="../mylisting/my-listings.php" class="action">

                        <div class="action-icon green">
                            <i class="fa-solid fa-chart-column"></i>
                        </div>

                        <span>My Listings</span>

                    </a>

                </div>

            </div>

        </section>


        <section class="bottom-banner">

            <div>

                <h2>
                    Be a hero. Share food. Spread smiles.
                </h2>

                <p>
                    Your small action can bring a big change.
                </p>

            </div>


            <a href="../listfood/listfood.html" class="list-food-button">

                List Food Now

                <i class="fa-solid fa-arrow-right"></i>

            </a>

        </section>


    </main>

    </main>

    <script src="../store.js"></script>
    <script src="../shared-layout.js"></script>
    <script src="app.js"></script>

    </body>
</html>