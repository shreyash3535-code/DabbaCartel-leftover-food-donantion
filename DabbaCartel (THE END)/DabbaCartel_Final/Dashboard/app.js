(function () {
  const DC = window.DabbaCartel;
  if (!DC) return;

  function normalizeRole(role) {
    if (!role) return 'Donor';
    const r = String(role).toLowerCase();
    if (r.includes('volunt')) return 'Volunteer';
    if (r.includes('ngo') || r.includes('charity')) return 'NGO';
    return 'Donor';
  }

  function renderRoleHeroBanner(user, role) {
    let holder = document.getElementById('roleHeroBanner');
    if (!holder) {
      const stats = document.querySelector('.stats-container');
      if (stats && stats.parentNode) {
        holder = document.createElement('div');
        holder.id = 'roleHeroBanner';
        stats.parentNode.insertBefore(holder, stats);
      } else {
        return;
      }
    }

    if (role === 'Volunteer') {
      holder.innerHTML = 
        '<div class="role-hero-banner volunteer-theme">' +
        '  <div class="role-hero-content">' +
        '    <span class="role-hero-tag"><i class="fa-solid fa-truck-fast"></i> Volunteer Rescue Center</span>' +
        '    <h2>Food Rescue Missions Waiting Near You!</h2>' +
        '    <p>Fresh prepared meals are ready for pickup across Panvel & Navi Mumbai. Help collect donations from donors and transport them safely to local shelters.</p>' +
        '    <div class="role-hero-actions">' +
        '      <a href="../foodlistings/food-listings.html" class="hero-action-btn primary"><i class="fa-solid fa-location-dot"></i> Browse & Claim Food to Deliver</a>' +
        '      <a href="../mybooking/mybookings.html" class="hero-action-btn secondary"><i class="fa-solid fa-box-open"></i> My Active Deliveries</a>' +
        '    </div>' +
        '  </div>' +
        '  <div class="role-hero-icon-bubble">' +
        '    <i class="fa-solid fa-person-walking-luggage"></i>' +
        '  </div>' +
        '</div>';
    } else if (role === 'NGO') {
      holder.innerHTML = 
        '<div class="role-hero-banner ngo-theme">' +
        '  <div class="role-hero-content">' +
        '    <span class="role-hero-tag"><i class="fa-solid fa-building-ngo"></i> NGO Community Hub</span>' +
        '    <h2>Claim Bulk Meals for Shelters & Beneficiaries</h2>' +
        '    <p>Directly request prepared food donations in your area to feed community members, children in care centers, and local feeding programs.</p>' +
        '    <div class="role-hero-actions">' +
        '      <a href="../foodlistings/food-listings.html" class="hero-action-btn primary"><i class="fa-solid fa-bowl-food"></i> Request Available Food</a>' +
        '      <a href="../mybooking/mybookings.html" class="hero-action-btn secondary"><i class="fa-solid fa-clipboard-check"></i> Distribution Records</a>' +
        '    </div>' +
        '  </div>' +
        '  <div class="role-hero-icon-bubble">' +
        '    <i class="fa-solid fa-boxes-stacked"></i>' +
        '  </div>' +
        '</div>';
    } else {
      // Default: Donor
      holder.innerHTML = 
        '<div class="role-hero-banner donor-theme">' +
        '  <div class="role-hero-content">' +
        '    <span class="role-hero-tag"><i class="fa-solid fa-hand-holding-heart"></i> Food Donor Portal</span>' +
        '    <h2>Have Extra Food Today? List it in Seconds!</h2>' +
        '    <p>Turn fresh untouched food into warm, wholesome meals. Local volunteers and registered NGOs will pick it up and deliver it to those in need.</p>' +
        '    <div class="role-hero-actions">' +
        '      <a href="../listfood/listfood.html" class="hero-action-btn primary"><i class="fa-solid fa-circle-plus"></i> List Food Now</a>' +
        '      <a href="../mylisting/my-listings.html" class="hero-action-btn secondary"><i class="fa-solid fa-cube"></i> Manage My Listings</a>' +
        '    </div>' +
        '  </div>' +
        '  <div class="role-hero-icon-bubble">' +
        '    <i class="fa-solid fa-utensils"></i>' +
        '  </div>' +
        '</div>';
    }
  }

  function updateStatsForRole(user, role) {
    const db = DC.loadDb();
    const uidStr = String(user.id);
    const cards = document.querySelectorAll('.stats-container .stat-card');
    if (cards.length < 4) return;

    if (role === 'Volunteer') {
      const availablePickups = db.listings.filter(l => l.status === 'active' && String(l.ownerId) !== uidStr);
      const myDeliveries = db.bookings.filter(b => String(b.bookerId) === uidStr);
      const completedDeliveries = myDeliveries.filter(b => b.status === 'completed');
      let mealsRescued = completedDeliveries.reduce((sum, b) => sum + DC.parseMeals(b.quantity), 0);
      if (mealsRescued === 0 && myDeliveries.length > 0) {
        mealsRescued = myDeliveries.reduce((sum, b) => sum + DC.parseMeals(b.quantity), 0);
      }
      const peopleFed = mealsRescued;

      cards[0].querySelector('.stat-icon').className = 'stat-icon blue';
      cards[0].querySelector('.stat-icon i').className = 'fa-solid fa-truck-fast';
      cards[0].querySelector('.stat-info h2').textContent = String(availablePickups.length).padStart(2, '0');
      cards[0].querySelector('.stat-info p').innerHTML = 'Available Pickups<br>Near You';

      cards[1].querySelector('.stat-icon').className = 'stat-icon green';
      cards[1].querySelector('.stat-icon i').className = 'fa-solid fa-circle-check';
      cards[1].querySelector('.stat-info h2').textContent = String(completedDeliveries.length).padStart(2, '0');
      cards[1].querySelector('.stat-info p').innerHTML = 'Deliveries Done<br>This Month';

      cards[2].querySelector('.stat-icon').className = 'stat-icon orange';
      cards[2].querySelector('.stat-icon i').className = 'fa-solid fa-box-open';
      cards[2].querySelector('.stat-info h2').textContent = String(mealsRescued).padStart(2, '0');
      cards[2].querySelector('.stat-info p').innerHTML = 'Meals Rescued<br>& Delivered';

      cards[3].querySelector('.stat-icon').className = 'stat-icon light-green';
      cards[3].querySelector('.stat-icon i').className = 'fa-solid fa-hands-holding-child';
      cards[3].querySelector('.stat-info h2').textContent = String(peopleFed).padStart(2, '0');
      cards[3].querySelector('.stat-info p').innerHTML = 'People Fed Via<br>Your Deliveries';

    } else if (role === 'NGO') {
      const activeOffers = db.listings.filter(l => l.status === 'active');
      const myClaims = db.bookings.filter(b => String(b.bookerId) === uidStr);
      const successfulClaims = myClaims.filter(b => b.status === 'completed' || b.status === 'upcoming');
      let mealsDistributed = successfulClaims.reduce((sum, b) => sum + DC.parseMeals(b.quantity), 0);
      if (mealsDistributed === 0 && myClaims.length > 0) {
        mealsDistributed = myClaims.reduce((sum, b) => sum + DC.parseMeals(b.quantity), 0);
      }
      const beneficiaries = mealsDistributed;

      cards[0].querySelector('.stat-icon').className = 'stat-icon blue';
      cards[0].querySelector('.stat-icon i').className = 'fa-solid fa-boxes-stacked';
      cards[0].querySelector('.stat-info h2').textContent = String(activeOffers.length).padStart(2, '0');
      cards[0].querySelector('.stat-info p').innerHTML = 'Available Offers<br>In Area';

      cards[1].querySelector('.stat-icon').className = 'stat-icon green';
      cards[1].querySelector('.stat-icon i').className = 'fa-solid fa-clipboard-check';
      cards[1].querySelector('.stat-info h2').textContent = String(successfulClaims.length).padStart(2, '0');
      cards[1].querySelector('.stat-info p').innerHTML = 'Bulk Claims<br>This Month';

      cards[2].querySelector('.stat-icon').className = 'stat-icon orange';
      cards[2].querySelector('.stat-icon i').className = 'fa-solid fa-utensils';
      cards[2].querySelector('.stat-info h2').textContent = String(mealsDistributed).padStart(2, '0');
      cards[2].querySelector('.stat-info p').innerHTML = 'Meals Distributed<br>To Beneficiaries';

      cards[3].querySelector('.stat-icon').className = 'stat-icon light-green';
      cards[3].querySelector('.stat-icon i').className = 'fa-solid fa-users';
      cards[3].querySelector('.stat-info h2').textContent = String(beneficiaries).padStart(2, '0');
      cards[3].querySelector('.stat-info p').innerHTML = 'Shelter Residents<br>& People Fed';

    } else {
      const stats = DC.dashboardStats(user.id);
      cards[0].querySelector('.stat-icon').className = 'stat-icon green';
      cards[0].querySelector('.stat-icon i').className = 'fa-solid fa-bowl-food';
      cards[0].querySelector('.stat-info h2').textContent = String(stats.listings).padStart(2, '0');
      cards[0].querySelector('.stat-info p').innerHTML = 'Food Listing This<br>Month';

      cards[1].querySelector('.stat-icon').className = 'stat-icon orange';
      cards[1].querySelector('.stat-icon i').className = 'fa-solid fa-hand-holding-heart';
      cards[1].querySelector('.stat-info h2').textContent = String(stats.donations).padStart(2, '0');
      cards[1].querySelector('.stat-info p').innerHTML = 'Successful Donation<br>This Month';

      cards[2].querySelector('.stat-icon').className = 'stat-icon blue';
      cards[2].querySelector('.stat-icon i').className = 'fa-solid fa-people-group';
      cards[2].querySelector('.stat-info h2').textContent = String(stats.meals).padStart(2, '0');
      cards[2].querySelector('.stat-info p').innerHTML = 'Meals Donated<br>This Month';

      cards[3].querySelector('.stat-icon').className = 'stat-icon light-green';
      cards[3].querySelector('.stat-icon i').className = 'fa-solid fa-leaf';
      cards[3].querySelector('.stat-info h2').textContent = String(stats.people).padStart(2, '0');
      cards[3].querySelector('.stat-info p').innerHTML = 'People Helped<br>Through You';
    }
  }

  let dashboardUserCoords = { lat: 18.9894, lng: 73.1175 };

  function initDashboardCoordinates() {
    const user = DC.currentUser() || {};
    if (user.lat != null && user.lng != null && !isNaN(user.lat)) {
      dashboardUserCoords = { lat: Number(user.lat), lng: Number(user.lng) };
    } else if (user.location && DC.geocodeAddress) {
      DC.geocodeAddress(user.location).then(function (coords) {
        if (coords && coords.lat != null) {
          dashboardUserCoords = { lat: Number(coords.lat), lng: Number(coords.lng) };
          renderNearbyList(normalizeRole(user.role));
          renderRecentFood(normalizeRole(user.role));
        }
      }).catch(function () {});
    }

    if (DC.getCurrentPosition) {
      DC.getCurrentPosition({ enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 })
        .then(function (pos) {
          if (pos && pos.lat != null && pos.lng != null) {
            dashboardUserCoords = { lat: Number(pos.lat), lng: Number(pos.lng) };
            renderNearbyList(normalizeRole(user.role));
            renderRecentFood(normalizeRole(user.role));
          }
        })
        .catch(function () {});
    }
  }

  function fillDashboard() {
    const user = DC.currentUser();
    if (!user) return;
    const role = normalizeRole(user.role);

    // Set user greeting, role badge, and navigation
    DC.setUserText(user);

    // Initialize precise dashboard coordinates
    initDashboardCoordinates();

    // Hero banner
    renderRoleHeroBanner(user, role);

    // Stat cards
    updateStatsForRole(user, role);

    renderRecentFood(role);
    renderActivity(role);
    renderNearbyList(role);
  }

  function renderRecentFood(role) {
    const card = document.querySelector('.recent-listings');
    if (!card) return;
    const header = card.querySelector('.card-header');
    const listings = DC.loadDb().listings.slice(0, 5);
    const extra = card.querySelectorAll('.recent-food-item, .empty-listing');
    extra.forEach(function (node) { node.remove(); });

    if (!listings.length) {
      const empty = document.createElement('a');
      if (role === 'Volunteer' || role === 'NGO') {
        empty.href = '../foodlistings/food-listings.html';
        empty.className = 'empty-listing';
        empty.innerHTML = '<div class="plus-circle"><i class="fa-solid fa-bowl-food"></i></div><h3>Browse Available Food</h3><p>Find meals ready to be rescued or claimed.</p>';
      } else {
        empty.href = '../listfood/listfood.html';
        empty.className = 'empty-listing';
        empty.innerHTML = '<div class="plus-circle"><i class="fa-solid fa-plus"></i></div><h3>List New Food</h3><p>Turn extra food into a meal someone can use.</p>';
      }
      card.appendChild(empty);
      return;
    }

    listings.forEach(function (item) {
      const owner = DC.userById(item.ownerId);
      const isMine = DC.currentUser() && String(DC.currentUser().id) === String(item.ownerId);
      const statusBadge = item.status === 'active' ? 'Available' : (item.status === 'completed' ? 'Completed' : 'Cancelled');

      let donorLat = item.lat != null ? Number(item.lat) : (owner && owner.lat != null ? Number(owner.lat) : null);
      let donorLng = item.lng != null ? Number(item.lng) : (owner && owner.lng != null ? Number(owner.lng) : null);
      let distStr = '';
      if (isMine) {
        distStr = ' · Your listing';
      } else if (donorLat != null && donorLng != null && !isNaN(donorLat) && !isNaN(donorLng)) {
        const km = DC.haversineKm(dashboardUserCoords, { lat: donorLat, lng: donorLng });
        if (km !== null && !isNaN(km)) {
          distStr = ' · ' + (km < 0.1 ? '< 0.1 km' : km.toFixed(1) + ' km away');
        }
      }

      const row = document.createElement('a');
      row.className = 'recent-food-item request-item';
      row.href = '../foodlistings/food-listings.html';
      row.innerHTML = '<div class="ngo-icon"><i class="fa-solid fa-bowl-food"></i></div>' +
        '<div class="ngo-details">' +
        '<h3>' + DC.escapeHtml(item.foodName) + '</h3>' +
        '<p><span style="text-transform:capitalize;font-weight:600;color:#287849;">' + statusBadge + '</span> · ' + DC.escapeHtml(item.quantity) + '</p>' +
        '<span>' + (isMine ? 'You' : DC.escapeHtml(owner ? owner.name : 'Member')) + ' · ' + DC.escapeHtml(item.address) + distStr + '</span>' +
        '</div>' +
        '<div class="request-right"><p>' + DC.formatWhen(item.createdAt) + '</p></div>';
      card.appendChild(row);
    });

    if (header) card.insertBefore(header, card.firstChild);
  }

  function renderActivity(role) {
    const card = document.querySelector('.recent-activity');
    if (!card) return;
    const items = DC.loadDb().activities.slice(0, 6);
    card.querySelectorAll('.activity-empty, .activity-item').forEach(function (node) { node.remove(); });

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'activity-empty';
      empty.innerHTML = '<i class="fa-regular fa-clock"></i><p>No recent activity</p>';
      card.appendChild(empty);
      return;
    }

    items.forEach(function (item) {
      const row = document.createElement('div');
      row.className = 'activity-item request-item';
      const icon = item.type === 'listing' ? 'fa-bowl-food' : (item.type === 'booking' ? 'fa-hand-holding-heart' : (item.type === 'message' ? 'fa-comment' : 'fa-clock'));
      row.innerHTML = '<div class="ngo-icon"><i class="fa-solid ' + icon + '"></i></div>' +
        '<div class="ngo-details">' +
        '<h3>' + DC.escapeHtml(item.text) + '</h3>' +
        '<span>' + DC.formatWhen(item.createdAt) + '</span>' +
        '</div>';
      card.appendChild(row);
    });
  }

  const resolvingNearbyAddresses = new Set();

  function nearbyListings() {
    const user = DC.currentUser() || {};
    const uidStr = String(user.id || '');
    const all = DC.loadDb().listings.filter(function (item) {
      return item.status === 'active';
    });

    // Prefer listings from other donors so donor does not see 0 km to their own listing
    const otherListings = all.filter(function (item) {
      return String(item.ownerId) !== uidStr;
    });
    const pool = otherListings.length ? otherListings : all;

    return pool.map(function (item) {
      const owner = DC.userById(item.ownerId);
      let donorLat = item.lat != null ? Number(item.lat) : (owner && owner.lat != null ? Number(owner.lat) : null);
      let donorLng = item.lng != null ? Number(item.lng) : (owner && owner.lng != null ? Number(owner.lng) : null);

      if (donorLat == null || donorLng == null || isNaN(donorLat) || isNaN(donorLng)) {
        const addr = item.address || (owner ? owner.location : '');
        const coords = DC.findLocalCoords ? DC.findLocalCoords(addr) : null;
        if (coords) {
          donorLat = coords.lat;
          donorLng = coords.lng;
          item.lat = coords.lat;
          item.lng = coords.lng;
        } else if (addr && DC.geocodeAddress && !resolvingNearbyAddresses.has(addr)) {
          resolvingNearbyAddresses.add(addr);
          DC.geocodeAddress(addr).then(function (c) {
            if (c && c.lat != null) {
              item.lat = c.lat;
              item.lng = c.lng;
              const curUser = DC.currentUser();
              renderNearbyList(normalizeRole(curUser ? curUser.role : 'Donor'));
            }
          }).catch(function () {});
        }
      }

      let km = null;
      if (donorLat != null && donorLng != null && !isNaN(donorLat) && !isNaN(donorLng)) {
        km = DC.haversineKm(dashboardUserCoords, { lat: donorLat, lng: donorLng });
      }

      return Object.assign({}, item, { km: km });
    }).sort(function (a, b) {
      return (a.km == null ? 9999 : a.km) - (b.km == null ? 9999 : b.km);
    });
  }

  function renderNearbyList(role) {
    const card = document.querySelector('.nearby-requests');
    if (!card) return;
    card.querySelectorAll('.request-item').forEach(function (node) { node.remove(); });
    const rows = nearbyListings().slice(0, 4);

    if (!rows.length) {
      const empty = document.createElement('div');
      empty.className = 'request-item';
      empty.innerHTML = '<div class="ngo-details"><h3>No nearby requests yet</h3><p>When food is listed, it appears here and on the map.</p></div>';
      card.appendChild(empty);
      return;
    }

    const actionText = role === 'Volunteer' ? 'Rescue &rarr;' : (role === 'NGO' ? 'Claim &rarr;' : 'View');

    rows.forEach(function (item) {
      const owner = DC.userById(item.ownerId);
      const isMine = DC.currentUser() && String(DC.currentUser().id) === String(item.ownerId);
      const row = document.createElement('div');
      row.className = 'request-item';

      let distanceText = '';
      if (isMine) {
        distanceText = 'Your listing';
      } else if (item.km != null && !isNaN(item.km)) {
        distanceText = item.km < 0.1 ? '< 0.1 km (Nearby)' : (item.km.toFixed(1) + ' km away');
      } else {
        distanceText = 'Nearby';
      }

      row.innerHTML = '<div class="ngo-icon"><i class="fa-solid fa-location-dot"></i></div>' +
        '<div class="ngo-details">' +
        '<h3>' + DC.escapeHtml(item.foodName) + '</h3>' +
        '<p>' + DC.escapeHtml(owner ? owner.name : 'Donor') + ' · ' + DC.escapeHtml(item.quantity) + '</p>' +
        '<span><i class="fa-solid fa-location-dot" style="font-size:11px;margin-right:4px;color:#287849;"></i>' + DC.escapeHtml(item.address || 'Panvel, Navi Mumbai') + '</span>' +
        '</div>' +
        '<div class="request-right">' +
        '<p class="request-distance" style="font-weight:700;color:#1f6140;font-size:11.5px;background:#eaf5ee;border:1px solid #c8e4d2;padding:3px 8px;border-radius:6px;display:inline-flex;align-items:center;gap:4px;margin-bottom:6px;"><i class="fa-solid fa-route"></i> ' + distanceText + '</p>' +
        '<button type="button" data-open="' + item.id + '">' + actionText + '</button>' +
        '</div>';
      card.appendChild(row);
    });

    card.querySelectorAll('[data-open]').forEach(function (button) {
      button.addEventListener('click', function () {
        location.href = '../foodlistings/food-listings.html';
      });
    });
  }

  window.initNearbyMap = function () {
    const holder = document.getElementById('map');
    if (!holder) return;
    if (!window.google || !google.maps) {
      holder.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;min-height:210px;background:#f5f6f0;border-radius:14px;color:#666;font-size:13px;padding:20px;text-align:center;"><i class="fa-solid fa-map-location-dot" style="font-size:24px;margin-right:10px;color:#287849;"></i>Interactive Food Map (Panvel & Navi Mumbai)</div>';
      return;
    }
    const user = DC.currentUser();
    const center = {
      lat: Number(user && user.lat) || DC.DEFAULT_CENTER.lat,
      lng: Number(user && user.lng) || DC.DEFAULT_CENTER.lng
    };
    const map = new google.maps.Map(holder, {
      zoom: 13,
      center: center,
      mapTypeControl: false,
      streetViewControl: false
    });
    new google.maps.Marker({
      position: center,
      map: map,
      title: 'Your Location'
    });

    nearbyListings().forEach(function (item) {
      if (item.lat == null || item.lng == null) return;
      const marker = new google.maps.Marker({
        position: { lat: Number(item.lat), lng: Number(item.lng) },
        map: map,
        title: item.foodName
      });
      const info = new google.maps.InfoWindow({
        content: '<div style="padding:4px 6px;"><strong>' + DC.escapeHtml(item.foodName) + '</strong><br>' +
                 '<span style="font-size:12px;color:#666;">' + DC.escapeHtml(item.quantity) + ' · ' + DC.escapeHtml(item.address) + '</span><br>' +
                 '<a href="../foodlistings/food-listings.html" style="font-size:11px;color:#287849;font-weight:bold;">Book &rarr;</a></div>'
      });
      marker.addListener('click', function () { info.open(map, marker); });
    });
  };

  function startDashboard() {
    if (!document.querySelector('.stats-container')) return;
    fillDashboard();
    const mapHolder = document.getElementById('map');
    if (mapHolder) {
      DC.loadMapsScript('initNearbyMap');
      setTimeout(function () {
        if (mapHolder.children.length === 0) {
          window.initNearbyMap();
        }
      }, 1500);
    }
  }

  window.addEventListener('dabbacartel:update', fillDashboard);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startDashboard);
  else startDashboard();
})();
