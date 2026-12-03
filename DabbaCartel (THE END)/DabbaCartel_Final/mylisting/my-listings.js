document.addEventListener('DOMContentLoaded', function () {
  const DC = window.DabbaCartel;
  if (!DC) return;
  const user = DC.currentUser();
  if (!user) return;

  const tabs = document.querySelectorAll('.tab');
  const container = document.getElementById('listingsHost');
  if (!container) return;
  let activeTab = 'active';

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

    if (event.target.closest('.cancel-btn')) {
      try {
        DC.cancelListing(id, user.id);
        if (DC.showToast) {
          DC.showToast('Listing cancelled. It is now moved to Cancelled.', 'info');
        }
        activeTab = 'cancelled';
        tabs.forEach(function (t) {
          if (t.dataset.tab === 'cancelled') t.classList.add('active');
          else t.classList.remove('active');
        });
        render();
      } catch (error) {
        if (DC.showToast) {
          DC.showToast(error.message || 'Could not cancel listing.', 'error');
        }
      }
      return;
    }

    if (event.target.closest('.message-link')) {
      const listing = DC.listingById(id);
      if (listing && listing.bookedBy) {
        location.href = '../messages/messages.html?user=' + encodeURIComponent(listing.bookedBy);
      }
    }
  });

  function render() {
    const allListings = DC.loadDb().listings;
    const mine = allListings.filter(function (item) {
      return String(item.ownerId) === String(user.id);
    });

    const counts = {
      active: mine.filter(function (item) { return item.status === 'active'; }).length,
      completed: mine.filter(function (item) { return item.status === 'completed'; }).length,
      cancelled: mine.filter(function (item) { return item.status === 'cancelled'; }).length
    };

    tabs.forEach(function (tab) {
      const key = tab.dataset.tab;
      const label = key.charAt(0).toUpperCase() + key.slice(1);
      tab.innerHTML = label + ' <span>(' + (counts[key] || 0) + ')</span>';
    });

    const rows = mine.filter(function (item) { return item.status === activeTab; });

    if (!rows.length) {
      const message = activeTab === 'active'
        ? 'No active food listings. When you list food, it will be visible here as Active.'
        : (activeTab === 'completed'
          ? 'No completed listings yet. When another user accepts/books your food, it will move here as Completed.'
          : 'No cancelled listings.');

      container.innerHTML = '<div class="empty-food" style="grid-column:1/-1;background:#fff;border-radius:18px;padding:48px;text-align:center;color:#666;">' +
        '<i class="fa-solid fa-bowl-food" style="font-size:36px;color:#287849;margin-bottom:12px;display:block;"></i>' +
        '<h2>No ' + activeTab + ' listings</h2>' +
        '<p style="margin:8px 0 16px;">' + message + '</p>' +
        (activeTab === 'active' ? '<a href="../listfood/listfood.html" class="book-btn" style="text-decoration:none;display:inline-block;">List Food Now</a>' : '') +
        '</div>';
      return;
    }

    container.innerHTML = rows.map(function (listing) {
      const booker = listing.bookedBy ? DC.userById(listing.bookedBy) : null;
      const imageUrl = DC.formatImageUrl ? DC.formatImageUrl(listing.image) : (listing.image || '');
      const image = imageUrl
        ? '<img class="food-image" src="' + DC.escapeHtml(imageUrl) + '" alt="' + DC.escapeHtml(listing.foodName) + '" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'flex\';">' +
          '<div class="food-placeholder" style="display:none;height:190px;background:#eaf5ee;border-radius:14px;align-items:center;justify-content:center;"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#1f6140;"></i></div>'
        : '<div class="food-placeholder" style="height:190px;background:#eaf5ee;border-radius:14px;display:flex;align-items:center;justify-content:center;"><i class="fa-solid fa-bowl-food" style="font-size:42px;color:#1f6140;"></i></div>';

      let actionButtons = '';
      let statusLabel = 'Available';
      let statusStyle = 'background:#eaf6ec;color:#287849;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;';

      if (listing.status === 'active') {
        statusLabel = 'Active';
        actionButtons = '<button class="cancel-btn" type="button"><i class="fa-solid fa-ban"></i> Cancel</button>';
      } else if (listing.status === 'completed') {
        statusLabel = 'Completed';
        statusStyle = 'background:#edf2ee;color:#435449;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;';
        if (booker) {
          actionButtons = '<a class="message-link" href="../messages/messages.html?user=' + encodeURIComponent(listing.bookedBy) + '"><i class="fa-regular fa-comment"></i> Message booker</a>';
        } else {
          actionButtons = '<span style="font-size:13px;color:#287849;font-weight:600;"><i class="fa-solid fa-check"></i> Booked</span>';
        }
      } else {
        statusLabel = 'Cancelled';
        statusStyle = 'background:#faecea;color:#c44026;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;';
        actionButtons = '<span style="font-size:12px;color:#888;">Cancelled</span>';
      }

      return '<article class="food-listing-card" data-id="' + listing.id + '">' +
        image +
        '<h2 style="margin:12px 0 6px;">' + DC.escapeHtml(listing.foodName) + '</h2>' +
        '<p class="food-meta" style="font-size:13px;color:#666;margin:4px 0;"><i class="fa-solid fa-utensils"></i> ' + DC.escapeHtml([listing.category, listing.quantity].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="food-location" style="font-size:13px;color:#666;margin:4px 0;"><i class="fa-solid fa-location-dot"></i> ' + DC.escapeHtml(listing.address || 'Panvel, Navi Mumbai') + '</p>' +
        '<p class="food-date" style="font-size:12px;color:#888;margin:4px 0;"><i class="fa-regular fa-clock"></i> Listed ' + DC.formatWhen(listing.createdAt) + '</p>' +
        (booker ? '<p class="food-booker" style="font-size:13px;color:#1f6140;margin:4px 0;font-weight:600;"><i class="fa-solid fa-user-check"></i> Booked by ' + DC.escapeHtml(booker.name) + '</p>' : '') +
        (listing.description ? '<p class="food-desc" style="font-size:12px;color:#777;margin:6px 0;background:#fafaf6;padding:8px;border-radius:8px;">' + DC.escapeHtml(listing.description) + '</p>' : '') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px dashed #e4e7eb;">' +
        '<span class="food-status" style="' + statusStyle + '">' + statusLabel + '</span>' +
        '<div style="display:flex;gap:10px;align-items:center;">' + actionButtons + '</div>' +
        '</div>' +
        '</article>';
    }).join('');
  }

  window.addEventListener('dabbacartel:update', render);
  render();
});
