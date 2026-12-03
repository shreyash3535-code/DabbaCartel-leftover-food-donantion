<?php
header('Location: messages.html');
exit;
?>


$user_id = current_user_id($conn);


/* =========================================
   GET MESSAGES
========================================= */

$result = null;
$total_messages = 0;

if (table_exists($conn, 'messages') && table_exists($conn, 'users')) {
    $sql = "

SELECT

    messages.id,
    messages.message,
    messages.is_read,
    messages.created_at,

    users.name AS sender_name

FROM messages

INNER JOIN users

ON messages.sender_id = users.id

WHERE messages.receiver_id = ?

ORDER BY messages.created_at DESC

    ";


    $stmt = mysqli_prepare($conn, $sql);

    if ($stmt) {
        mysqli_stmt_bind_param($stmt, "i", $user_id);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
    }
}

/* =========================================
   MESSAGE COUNTS
========================================= */

if (table_exists($conn, 'messages')) {
    $total_sql = "

SELECT COUNT(*) AS total

FROM messages

WHERE receiver_id = ?

    ";


    $total_stmt = mysqli_prepare($conn, $total_sql);

    if ($total_stmt) {
        mysqli_stmt_bind_param($total_stmt, "i", $user_id);
        mysqli_stmt_execute($total_stmt);
        $total_result = mysqli_stmt_get_result($total_stmt);
        $total_data = mysqli_fetch_assoc($total_result);
        $total_messages = (int) ($total_data['total'] ?? 0);
    }
}

?>

<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Messages - DabbaCartel</title>


    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">


    <link rel="stylesheet"
          href="messages.css">

    <link rel="stylesheet" href="../shared-layout.css">
<link rel="stylesheet" href="../pinterest-theme.css">

</head>


<body>


<!-- =========================================
     SIDEBAR
========================================= -->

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


        <a href="messages.php"
           class="menu-item active">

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



<!-- =========================================
     MAIN
========================================= -->

<main class="main-content">


    <!-- TOPBAR -->

    <header class="topbar">


        <div class="welcome-section">


            <button class="menu-button">

                <i class="fa-solid fa-bars"></i>

            </button>


            <div>

                <h1>Messages</h1>

                <p>
                    Connect with donors,NGOs and Volunteers.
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



    <!-- SEARCH -->

    <div class="search-container">


        <i class="fa-solid fa-magnifying-glass"></i>


        <input
            type="text"
            id="searchMessages"
            placeholder="Search messages....">


    </div>



    <!-- FILTER -->

    <div class="message-filters">


        <button class="filter-btn active"
                data-filter="all">

            All

        </button>


        <button class="filter-btn"
                data-filter="unread">

            Unread

        </button>


        <button class="filter-btn"
                data-filter="donor">

            Donors

        </button>


        <button class="filter-btn"
                data-filter="ngo">

            NGOs

        </button>


        <button class="filter-btn"
                data-filter="volunteer">

            Volunte

        </button>


    </div>



    <!-- MESSAGE AREA -->

    <section class="messages-area">


        <?php

        if ($result && mysqli_num_rows($result) > 0) {


            while ($row =
                mysqli_fetch_assoc($result)) {


        ?>


            <div class="message-card

                <?php

                if ($row['is_read'] == 0) {

                    echo 'unread';

                }

                ?>"

                data-type="donor"

                data-read="<?php

                echo $row['is_read']
                    ? 'true'
                    : 'false';

                ?>">


                <div class="message-avatar">

                    <i class="fa-solid fa-user"></i>

                </div>


                <div class="message-info">


                    <div class="message-header">


                        <h3>

                            <?php

                            echo htmlspecialchars(
                                $row['sender_name']
                            );

                            ?>

                        </h3>


                        <span>

                            <?php

                            echo date(
                                "g:i A",
                                strtotime(
                                    $row['created_at']
                                )
                            );

                            ?>

                        </span>


                    </div>


                    <p class="message-type">

                        User

                    </p>


                    <p class="message-text">

                        <?php

                        echo htmlspecialchars(
                            $row['message']
                        );

                        ?>

                    </p>


                </div>


            </div>


        <?php

            }

        }

        else {

        ?>


            <div class="empty-messages">

                <i class="fa-regular fa-comments"></i>

                <h3>No messages yet</h3>

                <p>
                    Your conversations will appear here.
                </p>

            </div>


        <?php

        }

        ?>


    </section>



    <!-- MESSAGE INPUT -->

    <div class="message-input-container">


        <input
            type="text"
            id="messageInput"
            placeholder="Type a message">


        <button class="attachment-btn">

            <i class="fa-solid fa-file-circle-plus"></i>

        </button>


        <button
            class="send-btn"
            id="sendMessage">

            <i class="fa-solid fa-paper-plane"></i>

        </button>


    </div>


</main>


<script src="messages.js"></script>


</body>

</html>