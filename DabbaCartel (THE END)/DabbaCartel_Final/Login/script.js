document.addEventListener('DOMContentLoaded', () => {
  const signupForm = document.getElementById('signupForm');
  const loginForm = document.getElementById('loginForm');
  if (signupForm) signupForm.addEventListener('submit', handleSignup);
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const roleCards = document.querySelectorAll('.role-card');
  roleCards.forEach(card => {
    card.addEventListener('click', () => {
      const container = card.closest('.role-options') || document;
      container.querySelectorAll('.role-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });
});

function validateEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function togglePassword() {
  const password = document.getElementById('password');
  if (password) password.type = password.type === 'password' ? 'text' : 'password';
}
window.togglePassword = togglePassword;

function showFormAlert(form, message, type = 'error') {
  if (!form) {
    if (window.DabbaCartel && window.DabbaCartel.showToast) {
      window.DabbaCartel.showToast(message, type);
    }
    return;
  }
  let alertBox = form.querySelector('.form-alert');
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.className = 'form-alert';
    form.insertBefore(alertBox, form.firstChild);
  }
  alertBox.className = 'form-alert ' + type;
  const icon = type === 'success' ? 'fa-solid fa-circle-check' : (type === 'info' ? 'fa-solid fa-circle-info' : 'fa-solid fa-circle-exclamation');
  const safeText = window.DabbaCartel ? window.DabbaCartel.escapeHtml(message) : message;
  alertBox.innerHTML = '<i class="' + icon + '"></i> <span>' + safeText + '</span>';
  alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearFormAlert(form) {
  if (!form) return;
  const alertBox = form.querySelector('.form-alert');
  if (alertBox) alertBox.remove();
}

async function handleSignup(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFormAlert(form);

  const username = form.elements.username.value.trim();
  const phone = form.elements.phone.value.trim();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const roleInput = form.querySelector('input[name="role"]:checked');
  const role = roleInput ? roleInput.value : 'Donor';

  if (username.length < 3) {
    showFormAlert(form, 'Username must be at least 3 characters.', 'error');
    if (form.elements.username) form.elements.username.focus();
    return;
  }
  if (!/^\d{10,}$/.test(phone)) {
    showFormAlert(form, 'Enter a valid phone number (at least 10 digits).', 'error');
    if (form.elements.phone) form.elements.phone.focus();
    return;
  }
  if (!validateEmail(email)) {
    showFormAlert(form, 'Enter a valid email address.', 'error');
    if (form.elements.email) form.elements.email.focus();
    return;
  }
  if (password.length < 6) {
    showFormAlert(form, 'Password must be at least 6 characters.', 'error');
    if (form.elements.password) form.elements.password.focus();
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn ? submitBtn.textContent : 'Sign Up';

  try {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating Account...';
    }
    await DabbaCartel.signup({ name: username, phone: phone, email: email, password: password, role: role });
    showFormAlert(form, 'Account created successfully as ' + role + '! Redirecting to your dashboard...', 'success');
    if (window.DabbaCartel && window.DabbaCartel.showToast) {
      window.DabbaCartel.showToast('Account created successfully as ' + role + '!', 'success');
    }
    setTimeout(() => {
      window.location.href = '../Dashboard/dashboard.html';
    }, 600);
  } catch (error) {
    showFormAlert(form, error.message || 'Failed to create account.', 'error');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }
}

async function handleLogin(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const form = event.currentTarget || document.getElementById('loginForm');
  clearFormAlert(form);

  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const remember = !!(form.querySelector('input[type="checkbox"]') && form.querySelector('input[type="checkbox"]').checked);

  if (!validateEmail(email)) {
    showFormAlert(form, 'Enter a valid email address.', 'error');
    if (form.elements.email) form.elements.email.focus();
    return;
  }
  if (!password) {
    showFormAlert(form, 'Enter your password.', 'error');
    if (form.elements.password) form.elements.password.focus();
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn ? submitBtn.textContent : 'Login';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';
  }

  try {
    const user = await DabbaCartel.login(email, password, remember);
    if (!user) throw new Error('Login failed. Please check your credentials.');

    showFormAlert(form, 'Login successful! Redirecting...', 'success');
    if (submitBtn) submitBtn.textContent = 'Redirecting...';
    window.location.href = '../Dashboard/dashboard.html';
  } catch (error) {
    showFormAlert(form, error.message || 'Login failed. Please check your email and password.', 'error');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }
}
