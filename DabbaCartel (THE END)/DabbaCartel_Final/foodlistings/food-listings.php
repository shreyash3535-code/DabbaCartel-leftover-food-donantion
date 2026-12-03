<?php
header('Location: food-listings.html');
exit;
?>

$listings = [];
$sql = "SELECT f.*, r.username AS owner_name
        FROM food_listings f
        LEFT JOIN registration r ON r.id=f.user_id
        WHERE f.status='Available'
          AND (f.expiry_time IS NULL OR f.expiry_time > NOW())
        ORDER BY f.created_at DESC, f.id DESC";
$stmt = mysqli_prepare($conn, $sql);
if ($stmt) {
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    while ($row = mysqli_fetch_assoc($result)) $listings[] = $row;
    mysqli_stmt_close($stmt);
}
$notice = $_GET['booked'] ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Food Listings - DabbaCartel</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
<link rel="stylesheet" href="../mylisting/my-listings.css"><link rel="stylesheet" href="../shared-layout.css">
<link rel="stylesheet" href="../pinterest-theme.css">
<style>
.food-listings-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}
.food-listing-card{background:#fff;border:1px solid #e1e5e8;border-radius:20px;padding:18px;overflow:hidden}
.food-listing-card .food-image{width:100%;height:190px;object-fit:cover;border-radius:14px;background:#f1f3f4}
.food-listing-card h2{font-size:19px;margin:14px 0 7px}.food-meta,.food-location,.food-owner{font-size:13px;color:#666;margin:8px 0}.book-btn{border:0;background:#287849;color:#fff;padding:10px 18px;border-radius:8px;cursor:pointer;font-size:13px}.book-btn:disabled{opacity:.6;cursor:not-allowed}.book-area{display:flex;justify-content:space-between;align-items:center;margin-top:15px;gap:10px}.empty-food{background:#fff;border:1px solid #e1e5e8;border-radius:20px;padding:60px;text-align:center;color:#777;grid-column:1/-1}
.notice{padding:12px 16px;background:#e9f7d9;border-radius:10px;margin-bottom:18px;color:#315f24}
</style>
</head>
<body>
<aside class="sidebar">
<div class="logo-section"><div class="logo-icon"><img src="../dabba-cartel-brand-logo.png" alt="DabbaCartel Logo"></div><div><h2>DabbaCartel</h2><p>No food waste, Just Goodness</p></div></div>
<nav class="sidebar-menu">
<a href="../Dashboard/dashboard.php" class="menu-item"><i class="fa-solid fa-house"></i><span>Dashboard</span></a>
<a href="../listfood/listfood.html" class="menu-item"><i class="fa-solid fa-circle-plus"></i><span>List Food</span></a>
<a href="food-listings.php" class="menu-item active" aria-current="page"><i class="fa-solid fa-bowl-food"></i><span>Food Listings</span></a>
<a href="../mylisting/my-listings.php" class="menu-item"><i class="fa-solid fa-cube"></i><span>My Listings</span></a>
<a href="../mybooking/mybookings.php" class="menu-item"><i class="fa-solid fa-box-open"></i><span>My Bookings</span></a>
<a href="../messages/messages.php" class="menu-item"><i class="fa-regular fa-comment"></i><span>Messages</span></a>
<a href="../profile/profile.php" class="menu-item"><i class="fa-regular fa-user"></i><span>Profile</span></a>
<a href="../Login/logout.php" class="menu-item logout"><i class="fa-solid fa-right-from-bracket"></i><span>Logout</span></a>
</nav></aside>
<main class="main-content">
<header class="topbar"><div class="welcome-section"><button class="menu-button"><i class="fa-solid fa-bars"></i></button><div><h1>Food Listings</h1><p>Find food shared by other DabbaCartel users.</p></div></div><div class="topbar-right"><div class="notification"><i class="fa-regular fa-bell"></i></div><div class="profile-image"><i class="fa-solid fa-user"></i></div></div></header>
<?php if ($notice === '1'): ?><div class="notice">Food booked successfully. You can see it in My Bookings.</div><?php elseif ($notice === 'already'): ?><div class="notice">This food has already been booked.</div><?php endif; ?>
<section class="food-listings-grid">
<?php if (!$listings): ?><div class="empty-food"><i class="fa-solid fa-bowl-food" style="font-size:36px"></i><h2>No food listings available</h2><p>New food shared by registered users will appear here.</p></div><?php endif; ?>
<?php foreach ($listings as $listing):
$image = trim((string)($listing['food_image'] ?? ''));
$imageSrc = $image ? (strpos($image,'uploads/')===0 ? '../listfood/'.$image : $image) : '';
?>
<article class="food-listing-card">
<?php if ($imageSrc): ?><img class="food-image" src="<?php echo esc($imageSrc); ?>" alt="Food"><?php else: ?><div class="food-image" style="display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#929c05"></i></div><?php endif; ?>
<h2><?php echo esc($listing['food_name']); ?></h2>
<p class="food-meta"><?php echo esc($listing['category']); ?> · <?php echo esc($listing['quantity']); ?></p>
<p class="food-location"><i class="fa-solid fa-location-dot"></i> <?php echo esc($listing['location'] ?: 'Location not provided'); ?></p>
<p class="food-owner"><i class="fa-solid fa-user"></i> Listed by <?php echo (int)$listing['user_id']===$user_id ? 'You' : esc($listing['owner_name'] ?: 'User'); ?></p>
<p class="food-meta"><i class="fa-regular fa-clock"></i> Expires <?php echo $listing['expiry_time'] ? date('d M, g:i A', strtotime($listing['expiry_time'])) : 'Not specified'; ?></p>
<?php if (!empty($listing['notes'])): ?><p class="food-meta"><?php echo esc($listing['notes']); ?></p><?php endif; ?>
<div class="book-area"><span class="status available">Available</span><?php if((int)$listing['user_id']===$user_id): ?><button class="book-btn" type="button" disabled>Your Listing</button><?php else: ?><form method="POST" action="book_food.php"><input type="hidden" name="food_id" value="<?php echo (int)$listing['id']; ?>"><button class="book-btn" type="submit">Book</button></form><?php endif; ?></div>
</article>
<?php endforeach; ?>
</section></main>
<script src="../shared-layout.js"></script>
</body></html>
