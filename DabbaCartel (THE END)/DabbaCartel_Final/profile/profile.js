document.addEventListener('DOMContentLoaded', function () {
  const DC = window.DabbaCartel;
  if (!DC) return;
  const user = DC.currentUser();
  if (!user) return;

  const cardName = document.getElementById('profile-card-name');
  const cardMemberSince = document.getElementById('profile-card-member-since');
  const cardRole = document.getElementById('profile-card-role');
  const valName = document.getElementById('val-name');
  const valEmail = document.getElementById('val-email');
  const valPhone = document.getElementById('val-phone');
  const valLocation = document.getElementById('val-location');
  const valRole = document.getElementById('val-role');
  const profileAbout = document.getElementById('profile-about');
  const aboutInlineActions = document.getElementById('about-inline-actions');
  const editAboutToggleBtn = document.getElementById('edit-about-toggle-btn');
  const saveAboutInlineBtn = document.getElementById('save-about-inline-btn');
  const cancelAboutInlineBtn = document.getElementById('cancel-about-inline-btn');

  // Modal elements
  const editModal = document.getElementById('editProfileModal');
  const openModalBtn = document.getElementById('openEditModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const cancelModalBtn = document.getElementById('cancelModalBtn');
  const editForm = document.getElementById('editProfileForm');
  const modalName = document.getElementById('modal-name');
  const modalEmail = document.getElementById('modal-email');
  const modalPhone = document.getElementById('modal-phone');
  const modalLocation = document.getElementById('modal-location');
  const modalRole = document.getElementById('modal-role');
  const modalAbout = document.getElementById('modal-about');

  function renderProfile() {
    const cur = DC.currentUser() || user;
    if (cardName) cardName.textContent = cur.name || 'Member';
    if (cardMemberSince) {
      const d = cur.createdAt ? new Date(cur.createdAt) : new Date();
      const monthYear = !isNaN(d.getTime()) ? d.toLocaleDateString([], { month: 'short', year: 'numeric' }) : '2026';
      cardMemberSince.textContent = 'Member since ' + monthYear;
    }
    const cardRoleText = document.getElementById('profile-card-role-text');
    if (cardRoleText) {
      cardRoleText.textContent = (cur.role || 'Donor') + ' • Verified';
    } else if (cardRole) {
      cardRole.textContent = cur.role || 'Donor';
    }
    const cardLoc = document.getElementById('profile-card-location');
    if (cardLoc) {
      cardLoc.innerHTML = '<i class="fa-solid fa-location-dot"></i> ' + DC.escapeHtml(cur.location || 'Panvel, Maharashtra');
    }

    if (valName) valName.textContent = cur.name || '';
    if (valEmail) valEmail.textContent = cur.email || '';
    if (valPhone) valPhone.textContent = cur.phone || 'Not provided';
    if (valLocation) valLocation.textContent = cur.location || 'Panvel, Maharashtra';
    if (valRole) valRole.textContent = cur.role || 'Individual Donor';
    if (profileAbout) profileAbout.value = cur.about || 'Food lover and believer that sharing is caring.';

    const avatarWrap = document.getElementById('avatarInnerContent');
    const avatarContainer = document.getElementById('profileAvatarContainer');

    if (cur.avatar) {
      const imgHtml = '<img src="' + DC.escapeHtml(cur.avatar) + '" alt="' + DC.escapeHtml(cur.name || 'Profile') + '" style="position:absolute;top:0;left:0;width:100%;height:100%;min-width:100%;min-height:100%;object-fit:cover;object-position:center center;display:block;border-radius:inherit;">';
      if (avatarWrap) {
        avatarWrap.innerHTML = imgHtml;
        avatarWrap.style.background = '#ffffff';
      }
      if (avatarContainer) avatarContainer.style.background = '#ffffff';
    } else {
      if (avatarWrap) {
        avatarWrap.innerHTML = '<i class="fa-solid fa-user" style="font-size:44px;color:#287849;"></i>';
        avatarWrap.style.background = '#e8f5e9';
      }
      if (avatarContainer) avatarContainer.style.background = '#e8f5e9';
    }

    // Populate modal
    if (modalName) modalName.value = cur.name || '';
    if (modalEmail) modalEmail.value = cur.email || '';
    if (modalPhone) modalPhone.value = cur.phone || '';
    if (modalLocation) modalLocation.value = cur.location || 'Panvel, Maharashtra';
    if (modalRole) modalRole.value = cur.role || 'Individual Donor';
    if (modalAbout) modalAbout.value = cur.about || '';
  }

  // --- Inline About Me Edit/Save Logic ---
  let isEditingAbout = false;
  let originalAbout = '';

  function startEditAbout() {
    isEditingAbout = true;
    originalAbout = profileAbout.value;
    profileAbout.readOnly = false;
    profileAbout.style.borderColor = '#287849';
    profileAbout.style.background = '#ffffff';
    profileAbout.style.boxShadow = '0 0 0 3px rgba(40, 120, 73, 0.15)';
    profileAbout.focus();
    if (aboutInlineActions) aboutInlineActions.style.display = 'flex';
    if (editAboutToggleBtn) editAboutToggleBtn.innerHTML = '<i class="fa-solid fa-check"></i> Save';
  }

  async function saveEditAbout() {
    const newAbout = profileAbout.value.trim();
    const cur = DC.currentUser() || user;
    await DC.updateUser(cur.id, { about: newAbout });

    profileAbout.readOnly = true;
    profileAbout.style.borderColor = '#d5dce0';
    profileAbout.style.background = '#fafaf6';
    profileAbout.style.boxShadow = 'none';
    if (aboutInlineActions) aboutInlineActions.style.display = 'none';
    if (editAboutToggleBtn) editAboutToggleBtn.textContent = 'Edit';
    isEditingAbout = false;

    renderProfile();
    if (DC.showToast) DC.showToast('About Me updated successfully! Changes saved to database.', 'success');
  }

  function cancelEditAbout() {
    profileAbout.value = originalAbout;
    profileAbout.readOnly = true;
    profileAbout.style.borderColor = '#d5dce0';
    profileAbout.style.background = '#fafaf6';
    profileAbout.style.boxShadow = 'none';
    if (aboutInlineActions) aboutInlineActions.style.display = 'none';
    if (editAboutToggleBtn) editAboutToggleBtn.textContent = 'Edit';
    isEditingAbout = false;
  }

  if (editAboutToggleBtn) {
    editAboutToggleBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!isEditingAbout) startEditAbout();
      else saveEditAbout();
    });
  }

  if (saveAboutInlineBtn) {
    saveAboutInlineBtn.addEventListener('click', function (e) {
      e.preventDefault();
      saveEditAbout();
    });
  }

  if (cancelAboutInlineBtn) {
    cancelAboutInlineBtn.addEventListener('click', function (e) {
      e.preventDefault();
      cancelEditAbout();
    });
  }

  // --- Modal Edit Logic ---
  function openModal(focusField) {
    renderProfile();
    if (editModal) editModal.style.display = 'flex';
    if (focusField) {
      const el = document.getElementById(focusField);
      if (el) setTimeout(() => el.focus(), 100);
    }
  }

  function closeModal() {
    if (editModal) editModal.style.display = 'none';
  }

  if (openModalBtn) openModalBtn.addEventListener('click', () => openModal('modal-name'));
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

  const modalFetchLocBtn = document.getElementById('modalFetchLocBtn');
  if (modalFetchLocBtn) {
    modalFetchLocBtn.addEventListener('click', async function () {
      modalFetchLocBtn.disabled = true;
      modalFetchLocBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Locating...';
      try {
        const pos = DC.getCurrentPosition ? await DC.getCurrentPosition() : null;
        if (pos) {
          const addr = DC.reverseGeocode ? await DC.reverseGeocode(pos.lat, pos.lng) : '';
          if (modalLocation) modalLocation.value = addr || `${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}`;
          if (DC.showToast) DC.showToast('Location fetched successfully!', 'success');
        }
      } catch (err) {
        if (DC.showToast) DC.showToast(err.message || 'Could not fetch location.', 'error');
      } finally {
        modalFetchLocBtn.disabled = false;
        modalFetchLocBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Detect Location';
      }
    });
  }

  if (editModal) {
    editModal.addEventListener('click', function (e) {
      if (e.target === editModal) closeModal();
    });
  }

  // Connect row Edit buttons to modal with specific focus
  document.querySelectorAll('.edit-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      const field = this.dataset.field;
      if (field === 'About Me') return; // Handled by inline toggle
      const focusMap = {
        'Full Name': 'modal-name',
        'Email': 'modal-email',
        'Phone': 'modal-phone',
        'Location': 'modal-location',
        'Who am I': 'modal-role'
      };
      openModal(focusMap[field] || 'modal-name');
    });
  });

  // Handle Modal Form Submission
  if (editForm) {
    editForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const cur = DC.currentUser() || user;
      const name = modalName.value.trim();
      const email = modalEmail.value.trim().toLowerCase();
      const phone = modalPhone.value.trim();
      const location = modalLocation.value.trim();
      const role = modalRole.value;
      const about = modalAbout.value.trim();

      if (name.length < 2) {
        if (DC.showToast) DC.showToast('Name must be at least 2 characters.', 'error');
        if (modalName) modalName.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (DC.showToast) DC.showToast('Enter a valid email address.', 'error');
        if (modalEmail) modalEmail.focus();
        return;
      }
      if (phone.length < 7) {
        if (DC.showToast) DC.showToast('Enter a valid phone number.', 'error');
        if (modalPhone) modalPhone.focus();
        return;
      }

      const patch = {
        name: name,
        email: email,
        phone: phone,
        location: location || 'Panvel, Maharashtra',
        role: role,
        about: about
      };

      try {
        if (location) {
          const coords = await DC.geocodeAddress(location);
          if (coords) {
            patch.lat = coords.lat;
            patch.lng = coords.lng;
          }
        }
        await DC.updateUser(cur.id, patch);
        closeModal();
        renderProfile();
        DC.setUserText(DC.currentUser());
        if (DC.showToast) DC.showToast('Profile updated successfully! Changes saved to database.', 'success');
      } catch (err) {
        if (DC.showToast) DC.showToast(err.message || 'Failed to update profile.', 'error');
      }
    });
  }

  // --- Avatar Click & Upload Logic ---
  const avatarContainer = document.getElementById('profileAvatarContainer');
  const avatarFileInput = document.getElementById('profileAvatarFileInput');

  function openPhotoPicker(e) {
    if (e) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
    }
    const input = document.getElementById('profileAvatarFileInput');
    if (input) {
      input.value = '';
      input.click();
    }
  }

  // Expose globally for instant trigger
  window.triggerProfilePhotoUpload = openPhotoPicker;

  if (avatarContainer) {
    avatarContainer.addEventListener('click', openPhotoPicker);
    avatarContainer.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPhotoPicker(e);
      }
    });
  }

  if (avatarFileInput) {
    avatarFileInput.addEventListener('change', async function () {
      const file = avatarFileInput.files && avatarFileInput.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        if (DC.showToast) DC.showToast('Please choose an image file (PNG, JPG, JPEG, WEBP).', 'error');
        avatarFileInput.value = '';
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        if (DC.showToast) DC.showToast('File is too large. Please select an image under 10MB.', 'error');
        avatarFileInput.value = '';
        return;
      }

      const cur = DC.currentUser() || user;
      const avatarWrap = document.getElementById('avatarInnerContent');

      try {
        if (avatarWrap) {
          avatarWrap.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="font-size:24px;color:#287849;"></i>';
        }

        const dataUrl = await DC.fileToDataUrl(file);
        if (!dataUrl) throw new Error('Could not process image.');

        await DC.updateUser(cur.id, { avatar: dataUrl });
        const updated = DC.currentUser();
        DC.setUserText(updated);
        renderProfile();
        if (DC.showToast) DC.showToast('Personal photo added successfully! Saved to your profile.', 'success');
      } catch (err) {
        if (DC.showToast) DC.showToast(err.message || 'Failed to update profile picture.', 'error');
        renderProfile();
      } finally {
        avatarFileInput.value = '';
      }
    });
  }

  window.addEventListener('dabbacartel:update', renderProfile);
  renderProfile();
});
