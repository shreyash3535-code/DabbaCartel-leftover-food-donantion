document.addEventListener('DOMContentLoaded', function () {
  const DC = window.DabbaCartel;
  if (!DC) return;
  const user = DC.currentUser();
  if (!user) return;
  const container = document.getElementById('foodListings');
  if (!container) return;

  // Receiver coordinates: initialize with user coordinates or default center
  let receiverCoords = {
    lat: user.lat != null ? Number(user.lat) : 18.9894,
    lng: user.lng != null ? Number(user.lng) : 73.1175
  };

  // Resolve receiver coordinates from written location if available
  if (user.location && DC.geocodeAddress) {
    DC.geocodeAddress(user.location).then(function (coords) {
      if (coords && coords.lat != null) {
        receiverCoords = { lat: Number(coords.lat), lng: Number(coords.lng) };
        render();
      }
    }).catch(function () {});
  }

  // Attempt live GPS position to get ultra-precise live distance
  if (DC.getCurrentPosition) {
    DC.getCurrentPosition({ enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 })
      .then(function (pos) {
        if (pos && pos.lat != null && pos.lng != null) {
          receiverCoords = { lat: Number(pos.lat), lng: Number(pos.lng) };
          render();
        }
      })
      .catch(function () {});
  }

  function isAvailable(listing) {
    if (listing.status !== 'active') return false;
    if (!listing.expiry) return true;
    const d = new Date(String(listing.expiry).replace(' ', 'T'));
    if (isNaN(d.getTime())) return true;
    return d > new Date();
  }

  const resolvingAddresses = new Set();

  function calculateDistance(listing, owner) {
    let donorLat = listing.lat != null ? Number(listing.lat) : (owner && owner.lat != null ? Number(owner.lat) : null);
    let donorLng = listing.lng != null ? Number(listing.lng) : (owner && owner.lng != null ? Number(owner.lng) : null);

    if (donorLat == null || donorLng == null || isNaN(donorLat) || isNaN(donorLng)) {
      const addrToResolve = listing.address || (owner ? owner.location : '');
      if (addrToResolve && DC.geocodeAddress && !resolvingAddresses.has(addrToResolve)) {
        resolvingAddresses.add(addrToResolve);
        DC.geocodeAddress(addrToResolve).then(function (c) {
          if (c && c.lat != null) {
            listing.lat = c.lat;
            listing.lng = c.lng;
            render();
          }
        }).catch(function () {});
      }
      return null;
    }

    const donorCoords = { lat: donorLat, lng: donorLng };
    if (!receiverCoords || receiverCoords.lat == null || receiverCoords.lng == null) {
      return null;
    }

    return DC.haversineKm(receiverCoords, donorCoords);
  }

  function render() {
    const listings = DC.loadDb().listings.filter(isAvailable);
    if (!listings.length) {
      container.innerHTML = '<div class="empty-food" style="grid-column:1/-1;background:#fff;border-radius:18px;padding:48px;text-align:center;color:#666;">' +
        '<i class="fa-solid fa-bowl-food" style="font-size:36px;color:#287849;margin-bottom:12px;display:block;"></i>' +
        '<h2>No food listings available right now</h2>' +
        '<p style="margin:8px 0 16px;">New food shared by registered donors will appear here.</p>' +
        '<a href="../listfood/listfood.html" class="book-btn" style="text-decoration:none;display:inline-block;">List Food Now</a>' +
        '</div>';
      return;
    }

    container.innerHTML = listings.map(function (listing) {
      const owner = DC.userById(listing.ownerId);
      const isMine = String(listing.ownerId) === String(user.id);
      const imageUrl = DC.formatImageUrl ? DC.formatImageUrl(listing.image) : (listing.image || '');
      const image = imageUrl
        ? '<img class="food-image" src="' + DC.escapeHtml(imageUrl) + '" alt="' + DC.escapeHtml(listing.foodName) + '" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'flex\';">' +
          '<div class="food-placeholder" style="display:none;height:190px;background:#eaf5ee;border-radius:14px;align-items:center;justify-content:center;"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#1f6140;"></i></div>'
        : '<div class="food-placeholder" style="height:190px;background:#eaf5ee;border-radius:14px;display:flex;align-items:center;justify-content:center;"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#1f6140;"></i></div>';

      const km = calculateDistance(listing, owner);
      let distanceBadge = '';
      if (isMine) {
        distanceBadge = '<span class="food-distance-badge mine" style="display:inline-flex;align-items:center;gap:4px;background:#e8f4fd;color:#0b69a3;border:1px solid #bce1f8;padding:2px 8px;border-radius:6px;font-size:11.5px;font-weight:700;"><i class="fa-solid fa-circle-user"></i> Your listing</span>';
      } else if (km !== null && !isNaN(km)) {
        const kmStr = km < 0.1 ? '< 0.1 km (Nearby)' : (km.toFixed(1) + ' km away');
        distanceBadge = '<span class="food-distance-badge" style="display:inline-flex;align-items:center;gap:4px;background:#eaf5ee;color:#1f6140;border:1px solid #c8e4d2;padding:2px 8px;border-radius:6px;font-size:11.5px;font-weight:700;"><i class="fa-solid fa-route"></i> ' + kmStr + '</span>';
      }

      const bookBtn = '<button class="book-btn" type="button" data-book="' + listing.id + '" style="cursor:pointer;"><i class="fa-solid fa-check"></i> Book</button>';
      const messageBtn = '<a class="message-link" href="../messages/messages.html?user=' + encodeURIComponent(listing.ownerId) + '" style="font-size:13px;color:#287849;text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:6px;"><i class="fa-regular fa-comment"></i> Message donor</a>';

      return '<article class="food-listing-card" data-id="' + listing.id + '">' +
        image +
        '<h2 style="margin:12px 0 6px;">' + DC.escapeHtml(listing.foodName) + '</h2>' +
        '<p class="food-meta" style="font-size:13px;color:#666;margin:4px 0;"><i class="fa-solid fa-utensils"></i> ' + DC.escapeHtml([listing.category, listing.quantity].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="food-location" style="font-size:13px;color:#666;margin:6px 0;display:flex;align-items:center;flex-wrap:wrap;gap:8px;">' +
          '<span><i class="fa-solid fa-location-dot"></i> ' + DC.escapeHtml(listing.address || 'Panvel, Navi Mumbai') + '</span>' +
          distanceBadge +
        '</p>' +
        '<p class="food-owner" style="font-size:13px;color:#666;margin:4px 0;"><i class="fa-solid fa-user"></i> Listed by ' + (isMine ? '<strong>You</strong>' : DC.escapeHtml(owner ? owner.name : 'Donor')) + '</p>' +
        (listing.description ? '<p class="food-desc" style="font-size:12px;color:#777;margin:6px 0;background:#fafaf6;padding:8px;border-radius:8px;">' + DC.escapeHtml(listing.description) + '</p>' : '') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px dashed #e4e7eb;">' +
        '<span class="food-status" style="background:#eaf6ec;color:#287849;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;">Available</span>' +
        '<div style="display:flex;gap:12px;align-items:center;">' + messageBtn + bookBtn + '</div>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  container.addEventListener('click', function (event) {
    const button = event.target.closest('[data-book]');
    if (!button) return;
    const listingId = button.dataset.book;
    const listing = DC.listingById(listingId);
    const name = listing ? listing.foodName : 'this food';

    try {
      DC.bookListing(listingId, user.id);
      if (DC.showToast) {
        DC.showToast('Food booked successfully! Redirecting to My Bookings...', 'success');
      }
      setTimeout(function () {
        location.href = '../mybooking/mybookings.html';
      }, 500);
    } catch (error) {
      if (DC.showToast) {
        DC.showToast(error.message || 'Could not complete booking.', 'error');
      }
      render();
    }
  });

  window.addEventListener('dabbacartel:update', render);
  render();
});
