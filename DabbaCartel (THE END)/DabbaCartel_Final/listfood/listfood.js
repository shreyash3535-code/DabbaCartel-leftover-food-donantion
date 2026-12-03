document.addEventListener('DOMContentLoaded', () => {
  const DC = window.DabbaCartel;
  if (!DC) return;
  const form = document.querySelector('form[action="#list-food"]');
  const imageInput = document.getElementById('food_image');
  const expiry = document.getElementById('expiry');
  const uploadLabel = document.querySelector('.image-upload');
  const addressInput = document.getElementById('address');
  const detectLocationBtn = document.getElementById('detectLocationBtn');
  const locationStatus = document.getElementById('locationStatus');
  const latInput = document.getElementById('latitude');
  const lngInput = document.getElementById('longitude');

  let detectedLat = null;
  let detectedLng = null;
  let lastFetchedAddress = '';

  if (expiry) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    expiry.min = now.toISOString().slice(0, 16);
    if (!expiry.value) {
      const oneHour = new Date(now.getTime() + 60 * 60 * 1000);
      expiry.value = oneHour.toISOString().slice(0, 16);
    }
  }

  if (imageInput) imageInput.addEventListener('change', previewImage);
  if (form) form.addEventListener('submit', submitListing);
  if (detectLocationBtn) {
    detectLocationBtn.addEventListener('click', () => fetchUserLocation(true));
  }

  // Automatically fetch location on page load
  fetchUserLocation(false);

  async function fetchUserLocation(isManual = false) {
    if (!navigator.geolocation && !DC.getCurrentPosition) {
      if (isManual && DC.showToast) {
        DC.showToast('Geolocation is not supported by your browser. Please enter address manually.', 'error');
      }
      return;
    }

    if (detectLocationBtn) {
      detectLocationBtn.disabled = true;
      detectLocationBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Locating...';
    }

    if (locationStatus) {
      locationStatus.style.display = 'inline-flex';
      locationStatus.className = 'location-status-pill loading';
      locationStatus.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Fetching your current location...';
    }

    try {
      const pos = DC.getCurrentPosition ? await DC.getCurrentPosition() : await getBrowserPosition();
      detectedLat = pos.lat;
      detectedLng = pos.lng;

      if (latInput) latInput.value = pos.lat;
      if (lngInput) lngInput.value = pos.lng;

      // Reverse geocode to get readable address
      let readableAddr = '';
      if (DC.reverseGeocode) {
        readableAddr = await DC.reverseGeocode(pos.lat, pos.lng);
      }

      if (readableAddr && addressInput) {
        // Fill address if empty or if user clicked detect location manually or had previous auto-fetched address
        if (!addressInput.value || isManual || addressInput.value === lastFetchedAddress) {
          addressInput.value = readableAddr;
          lastFetchedAddress = readableAddr;
        }
      }

      if (locationStatus) {
        locationStatus.className = 'location-status-pill success';
        const displayLabel = readableAddr ? (readableAddr.length > 45 ? readableAddr.substring(0, 42) + '...' : readableAddr) : `${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}`;
        locationStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + DC.escapeHtml('Location fetched: ' + displayLabel);
      }

      if (isManual && DC.showToast) {
        DC.showToast('Location fetched successfully!', 'success');
      }
    } catch (error) {
      if (locationStatus) {
        locationStatus.className = 'location-status-pill error';
        locationStatus.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> ' + DC.escapeHtml(error.message || 'Could not fetch location.');
      }
      if (isManual && DC.showToast) {
        DC.showToast(error.message || 'Could not fetch location. Please enter address manually.', 'error');
      }
    } finally {
      if (detectLocationBtn) {
        detectLocationBtn.disabled = false;
        detectLocationBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use Current Location';
      }
    }
  }

  function getBrowserPosition() {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
        (err) => reject(new Error(err.message || 'Geolocation failed.')),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  }

  function showInlineError(formEl, message, focusTarget) {
    if (DC.showToast) DC.showToast(message, 'error');
    let alertBox = formEl.querySelector('.form-alert');
    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.className = 'form-alert error';
      alertBox.style.cssText = 'display:flex;align-items:center;gap:10px;padding:12px 16px;background:#fdf2f2;border:1px solid #f8b4b4;border-radius:12px;color:#c81e1e;font-size:13.5px;font-weight:600;margin-bottom:20px;';
      formEl.insertBefore(alertBox, formEl.firstChild);
    }
    alertBox.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> <span>' + DC.escapeHtml(message) + '</span>';
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
  }

  function clearInlineAlert(formEl) {
    if (!formEl) return;
    const alertBox = formEl.querySelector('.form-alert');
    if (alertBox) alertBox.remove();
  }

  function previewImage(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      if (DC.showToast) DC.showToast('Please upload a valid image file (PNG, JPG, JPEG, WEBP).', 'error');
      event.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      if (DC.showToast) DC.showToast('Image size must not exceed 10MB.', 'error');
      event.target.value = '';
      return;
    }
    if (uploadLabel) {
      const url = URL.createObjectURL(file);
      uploadLabel.style.backgroundImage = 'url("' + url + '")';
      uploadLabel.style.backgroundSize = 'cover';
      uploadLabel.style.backgroundPosition = 'center';
      uploadLabel.style.minHeight = '180px';
      const icon = uploadLabel.querySelector('i');
      const p = uploadLabel.querySelector('p');
      const span = uploadLabel.querySelector('span');
      if (icon) icon.style.display = 'none';
      if (p) {
        p.textContent = 'Change image (' + file.name + ')';
        p.style.background = 'rgba(0,0,0,0.65)';
        p.style.color = '#fff';
        p.style.padding = '6px 14px';
        p.style.borderRadius = '8px';
        p.style.display = 'inline-block';
        p.style.marginTop = '110px';
      }
      if (span) span.style.display = 'none';
    }
  }

  async function submitListing(event) {
    event.preventDefault();
    const user = DC.currentUser();
    if (!user) return;
    const formEl = event.currentTarget;
    clearInlineAlert(formEl);

    const foodName = formEl.elements.food_name.value.trim();
    const category = formEl.elements.category.value;
    const quantity = formEl.elements.quantity.value.trim();
    const expiryValue = formEl.elements.expiry.value;
    const address = formEl.elements.address.value.trim();
    const description = formEl.elements.description.value.trim();

    if (foodName.length < 3) return showInlineError(formEl, 'Food name must be at least 3 characters long.', formEl.elements.food_name);
    if (!category) return showInlineError(formEl, 'Please select a food category.', formEl.elements.category);
    if (!/^\d+(\.\d+)?/.test(quantity)) return showInlineError(formEl, 'Please enter a valid quantity, for example 10 meals.', formEl.elements.quantity);
    if (!expiryValue || new Date(expiryValue) <= new Date()) return showInlineError(formEl, 'Expiry date and time must be in the future.', formEl.elements.expiry);
    if (!address) return showInlineError(formEl, 'Please enter a pickup address.', formEl.elements.address);

    const submit = formEl.querySelector('.submit-button');
    if (submit) {
      submit.disabled = true;
      submit.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
    }
    try {
      await DC.waitForMaps();
      const file = imageInput && imageInput.files && imageInput.files[0];
      const image = await DC.fileToDataUrl(file);

      // Determine accurate coordinates
      let finalLat = user.lat;
      let finalLng = user.lng;

      if (detectedLat !== null && detectedLng !== null && (address === lastFetchedAddress || !address)) {
        finalLat = detectedLat;
        finalLng = detectedLng;
      } else {
        const coords = await DC.geocodeAddress(address);
        if (coords) {
          finalLat = coords.lat;
          finalLng = coords.lng;
        }
      }

      const listing = {
        id: DC.uid('food'),
        foodName: foodName,
        category: category,
        quantity: quantity,
        expiry: expiryValue,
        address: address,
        description: description,
        image: image || '',
        status: 'active',
        ownerId: user.id,
        bookedBy: '',
        createdAt: Date.now(),
        lat: finalLat,
        lng: finalLng
      };
      await DC.addListing(listing);
      if (DC.showToast) DC.showToast('Food listed successfully! Redirecting to your listings...', 'success');
      setTimeout(() => {
        window.location.href = '../mylisting/my-listings.html';
      }, 500);
    } catch (error) {
      showInlineError(formEl, error.message || 'Could not list food.');
      if (submit) {
        submit.disabled = false;
        submit.innerHTML = '<i class="fa-solid fa-circle-plus"></i> List Food';
      }
    }
  }

  window.previewImage = previewImage;
  window.fetchUserLocation = fetchUserLocation;
});
