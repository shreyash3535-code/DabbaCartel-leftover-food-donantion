document.addEventListener('DOMContentLoaded', function () {
  const DC = window.DabbaCartel;
  if (!DC) return;
  const user = DC.currentUser();
  if (!user) return;

  const tabs = document.querySelectorAll('.tab');
  const container = document.getElementById('bookingContainer') || document.querySelector('.food-listings-grid');
  if (!container) return;

  let activeTab = 'active';

  // Receiver coordinates
  let receiverCoords = {
    lat: user.lat != null ? Number(user.lat) : 18.9894,
    lng: user.lng != null ? Number(user.lng) : 73.1175
  };

  // Resolve receiver coordinates from written location
  if (user.location && DC.geocodeAddress) {
    DC.geocodeAddress(user.location).then(function (coords) {
      if (coords && coords.lat != null) {
        receiverCoords = { lat: Number(coords.lat), lng: Number(coords.lng) };
        render();
      }
    }).catch(function () {});
  }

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

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (item) { item.classList.remove('active'); });
      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      render();
    });
  });

  container.addEventListener('click', function (event) {
    const card = event.target.closest('.food-listing-card');
    if (!card) return;
    const id = card.dataset.id;
    const booking = DC.loadDb().bookings.find(item => String(item.id) === String(id));
    if (!booking) return;

    // Contact / Message Donor
    if (event.target.closest('.message-link')) {
      location.href = '../messages/messages.html?user=' + encodeURIComponent(booking.ownerId);
      return;
    }

    // Complete / Mark Picked Up
    if (event.target.closest('.complete-btn')) {
      try {
        DC.completeBooking(id, user.id);
        if (DC.showToast) {
          DC.showToast('Booking marked as completed! Thank you for reducing food waste.', 'success');
        }
        activeTab = 'completed';
        tabs.forEach(function (t) {
          if (t.dataset.tab === 'completed') t.classList.add('active');
          else t.classList.remove('active');
        });
        render();
      } catch (error) {
        if (DC.showToast) {
          DC.showToast(error.message || 'Could not complete booking.', 'error');
        }
      }
      return;
    }

    // Cancel Booking
    if (event.target.closest('.cancel-btn')) {
      try {
        DC.cancelBooking(id, user.id);
        if (DC.showToast) {
          DC.showToast('Booking cancelled. The food is now available for other users.', 'info');
        }
        activeTab = 'cancelled';
        tabs.forEach(function (t) {
          if (t.dataset.tab === 'cancelled') t.classList.add('active');
          else t.classList.remove('active');
        });
        render();
      } catch (error) {
        if (DC.showToast) {
          DC.showToast(error.message || 'Could not cancel booking.', 'error');
        }
      }
    }
  });

  function render() {
    const mine = DC.loadDb().bookings.filter(function (item) {
      return String(item.bookerId) === String(user.id);
    });

    const groups = {
      active: mine.filter(function (item) { return item.status === 'active' || item.status === 'upcoming'; }),
      completed: mine.filter(function (item) { return item.status === 'completed'; }),
      cancelled: mine.filter(function (item) { return item.status === 'cancelled'; })
    };

    tabs.forEach(function (tab) {
      const key = tab.dataset.tab;
      const label = key.charAt(0).toUpperCase() + key.slice(1);
      const count = (groups[key] || []).length;
      tab.innerHTML = label + ' <span>(' + count + ')</span>';
    });

    const rows = groups[activeTab] || [];
    if (!rows.length) {
      const message = activeTab === 'active'
        ? 'No active food bookings. When you book food from Food Listings, it will be visible here as Active.'
        : (activeTab === 'completed'
          ? 'No completed bookings yet. Marked picked-up food will appear here.'
          : 'No cancelled bookings.');

      container.innerHTML = '<div class="empty-food" style="grid-column:1/-1;background:#fff;border-radius:18px;padding:48px;text-align:center;color:#666;">' +
        '<i class="fa-solid fa-box-open" style="font-size:36px;color:#287849;margin-bottom:12px;display:block;"></i>' +
        '<h2>No ' + activeTab + ' bookings</h2>' +
        '<p style="margin:8px 0 16px;">' + message + '</p>' +
        (activeTab === 'active' ? '<a href="../foodlistings/food-listings.html" class="book-btn" style="text-decoration:none;display:inline-block;">Browse Food Listings</a>' : '') +
        '</div>';
      return;
    }

    container.innerHTML = rows.map(function (booking) {
      const donor = DC.userById(booking.ownerId);
      const listing = DC.listingById(booking.listingId);
      const donorName = donor ? donor.name : 'Community Donor';

      // Fallback image resolution: booking.image or listing.image
      const rawImg = booking.image || (listing ? listing.image : '') || '';
      const imageUrl = DC.formatImageUrl ? DC.formatImageUrl(rawImg) : rawImg;

      const image = imageUrl
        ? '<img class="food-image" src="' + DC.escapeHtml(imageUrl) + '" alt="' + DC.escapeHtml(booking.foodName) + '" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'flex\';">' +
          '<div class="food-placeholder" style="display:none;height:190px;background:#eaf5ee;border-radius:14px;align-items:center;justify-content:center;"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#1f6140;"></i></div>'
        : '<div class="food-placeholder" style="height:190px;background:#eaf5ee;border-radius:14px;display:flex;align-items:center;justify-content:center;"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#1f6140;"></i></div>';

      const isBookingActive = booking.status === 'active' || booking.status === 'upcoming';
      let actionButtons = '';
      let statusLabel = 'Active';
      let statusStyle = 'background:#eaf6ec;color:#287849;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;';

      if (isBookingActive) {
        statusLabel = 'Active';
        actionButtons =
          '<button class="book-btn complete-btn" type="button" title="Confirm pickup" style="padding:7px 12px;font-size:12.5px;"><i class="fa-solid fa-check"></i> Mark Picked Up</button>' +
          '<a class="message-link" href="../messages/messages.html?user=' + encodeURIComponent(booking.ownerId) + '" title="Chat with donor"><i class="fa-regular fa-comment"></i> Message</a>' +
          '<button class="cancel-btn" type="button" title="Cancel booking" style="padding:7px 11px;font-size:12.5px;"><i class="fa-solid fa-ban"></i> Cancel</button>';
      } else if (booking.status === 'completed') {
        statusLabel = 'Completed';
        statusStyle = 'background:#edf2ee;color:#435449;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;';
        actionButtons = '<a class="message-link" href="../messages/messages.html?user=' + encodeURIComponent(booking.ownerId) + '"><i class="fa-regular fa-comment"></i> Message Donor</a>';
      } else {
        statusLabel = 'Cancelled';
        statusStyle = 'background:#faecea;color:#c44026;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;';
        actionButtons = '<span style="font-size:12px;color:#888;">Cancelled</span>';
      }

      let donorLat = booking.lat != null ? Number(booking.lat) : (listing && listing.lat != null ? Number(listing.lat) : (donor && donor.lat != null ? Number(donor.lat) : null));
      let donorLng = booking.lng != null ? Number(booking.lng) : (listing && listing.lng != null ? Number(listing.lng) : (donor && donor.lng != null ? Number(donor.lng) : null));

      if ((donorLat == null || donorLng == null || isNaN(donorLat) || isNaN(donorLng)) && DC.geocodeAddress) {
        const addrToResolve = booking.address || (listing ? listing.address : '') || (donor ? donor.location : '');
        if (addrToResolve) {
          const cached = DC.geocodeAddress(addrToResolve);
          if (cached && typeof cached.then === 'function') {
            cached.then(function (c) {
              if (c && c.lat != null) {
                booking.lat = c.lat;
                booking.lng = c.lng;
                render();
              }
            }).catch(function () {});
          }
        }
      }

      let distanceBadge = '';
      if (donorLat != null && donorLng != null && !isNaN(donorLat) && !isNaN(donorLng) && receiverCoords && receiverCoords.lat != null) {
        const km = DC.haversineKm(receiverCoords, { lat: donorLat, lng: donorLng });
        if (km !== null && !isNaN(km)) {
          const kmStr = km < 0.1 ? '< 0.1 km (Nearby)' : (km.toFixed(1) + ' km away');
          distanceBadge = '<span class="distance-badge"><i class="fa-solid fa-route"></i> ' + kmStr + '</span>';
        }
      }

      return '<article class="food-listing-card" data-id="' + booking.id + '">' +
        image +
        '<h2 style="margin:12px 0 6px;">' + DC.escapeHtml(booking.foodName || 'Food Item') + '</h2>' +
        '<p class="food-meta" style="font-size:13px;color:#666;margin:4px 0;"><i class="fa-solid fa-utensils"></i> ' + DC.escapeHtml([booking.category, booking.quantity].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="food-location" style="font-size:13px;color:#666;margin:4px 0;"><i class="fa-solid fa-location-dot"></i> ' + DC.escapeHtml(booking.address || 'Panvel, Navi Mumbai') + distanceBadge + '</p>' +
        '<p class="food-donor" style="font-size:13px;color:#1f6140;margin:4px 0;font-weight:600;"><i class="fa-solid fa-user-check"></i> Donor: ' + DC.escapeHtml(donorName) + '</p>' +
        '<p class="food-date" style="font-size:12px;color:#888;margin:4px 0;"><i class="fa-regular fa-clock"></i> Booked ' + DC.formatWhen(booking.createdAt) + '</p>' +
        (booking.description ? '<p class="food-desc" style="font-size:12px;color:#777;margin:6px 0;background:#fafaf6;padding:8px;border-radius:8px;">' + DC.escapeHtml(booking.description) + '</p>' : '') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px dashed #e4e7eb;flex-wrap:wrap;gap:8px;">' +
        '<span class="food-status" style="' + statusStyle + '">' + statusLabel + '</span>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' + actionButtons + '</div>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  window.addEventListener('dabbacartel:update', render);
  render();
});
