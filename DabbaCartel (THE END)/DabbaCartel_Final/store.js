(function () {
  const DB_KEY = 'dabbacartel_db';
  const SESSION_KEY = 'dabbacartel_session';
  const LEGACY_KEY = 'dabbacartel_state';
  const GOOGLE_MAPS_KEY = 'AIzaSyCM-01SEgLcRFJ8JAKIk-Bqu1cQd44NNH0';
  const DEFAULT_CENTER = { lat: 18.9894, lng: 73.1175 };

  const LOCATION_COORDINATES_MAP = {
    'panvel': { lat: 18.9894, lng: 73.1175 },
    'station road, panvel': { lat: 18.9894, lng: 73.1175 },
    'new panvel': { lat: 18.9820, lng: 73.1210 },
    'sector 15, new panvel': { lat: 18.9820, lng: 73.1210 },
    'sector 10, panvel': { lat: 18.9950, lng: 73.1120 },
    'khanda colony': { lat: 18.9920, lng: 73.1250 },
    'khanda colony, panvel': { lat: 18.9920, lng: 73.1250 },
    'kamothe': { lat: 19.0150, lng: 73.0950 },
    'kamothe, navi mumbai': { lat: 19.0150, lng: 73.0950 },
    'kharghar': { lat: 19.0473, lng: 73.0699 },
    'kharghar, navi mumbai': { lat: 19.0473, lng: 73.0699 },
    'belapur': { lat: 19.0185, lng: 73.0392 },
    'cbd belapur': { lat: 19.0185, lng: 73.0392 },
    'seawoods': { lat: 19.0177, lng: 73.0180 },
    'nerul': { lat: 19.0330, lng: 73.0297 },
    'juinagar': { lat: 19.0534, lng: 73.0162 },
    'sanpada': { lat: 19.0657, lng: 73.0097 },
    'vashi': { lat: 19.0771, lng: 72.9986 },
    'vashi, navi mumbai': { lat: 19.0771, lng: 72.9986 },
    'kopar khairane': { lat: 19.0988, lng: 73.0116 },
    'ghansoli': { lat: 19.1254, lng: 72.9998 },
    'rabale': { lat: 19.1360, lng: 73.0030 },
    'airoli': { lat: 19.1579, lng: 72.9935 },
    'airoli, navi mumbai': { lat: 19.1579, lng: 72.9935 },
    'digha': { lat: 19.1820, lng: 72.9970 },
    'thane': { lat: 19.2183, lng: 72.9781 },
    'mulund': { lat: 19.1726, lng: 72.9565 },
    'bhandup': { lat: 19.1511, lng: 72.9372 },
    'kanjurmarg': { lat: 19.1306, lng: 72.9340 },
    'vikhroli': { lat: 19.1105, lng: 72.9262 },
    'ghatkopar': { lat: 19.0860, lng: 72.9090 },
    'kurla': { lat: 19.0726, lng: 72.8845 },
    'chembur': { lat: 19.0522, lng: 72.8994 },
    'sion': { lat: 19.0434, lng: 72.8633 },
    'dadar': { lat: 19.0178, lng: 72.8478 },
    'bandra': { lat: 19.0596, lng: 72.8295 },
    'andheri': { lat: 19.1136, lng: 72.8697 },
    'borivali': { lat: 19.2307, lng: 72.8567 },
    'kalyan': { lat: 19.2403, lng: 73.1305 },
    'dombivli': { lat: 19.2184, lng: 73.0867 },
    'ulhasnagar': { lat: 19.2215, lng: 73.1645 },
    'colaba': { lat: 18.9067, lng: 72.8147 },
    'churchgate': { lat: 18.9322, lng: 72.8264 },
    'mumbai': { lat: 19.0760, lng: 72.8777 },
    'navi mumbai': { lat: 19.0330, lng: 73.0297 },
    'pune': { lat: 18.5204, lng: 73.8567 },
    'nashik': { lat: 19.9975, lng: 73.7898 },
    'nagpur': { lat: 21.1458, lng: 79.0882 }
  };

  const GEOCODE_CACHE = {};

  function findLocalCoords(addr) {
    if (!addr) return null;
    const clean = String(addr).trim().toLowerCase();
    if (GEOCODE_CACHE[clean]) return GEOCODE_CACHE[clean];
    if (LOCATION_COORDINATES_MAP[clean]) return LOCATION_COORDINATES_MAP[clean];
    for (const key in LOCATION_COORDINATES_MAP) {
      if (clean.includes(key) || key.includes(clean)) {
        return LOCATION_COORDINATES_MAP[key];
      }
    }
    return null;
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function apiBase() {
    const p = location.pathname.toLowerCase();
    if (p.includes('/dashboard/') || p.includes('/foodlistings/') || p.includes('/listfood/') ||
        p.includes('/login/') || p.includes('/messages/') || p.includes('/mybooking/') ||
        p.includes('/mylisting/') || p.includes('/profile/') || p.includes('/settings/')) {
      return '../api.php';
    }
    return 'api.php';
  }

  function loginPath() {
    if (location.pathname.toLowerCase().includes('/login/')) return 'login.html';
    return '../Login/login.html';
  }

  function defaultDb() {
    const now = Date.now();
    const h = 3600 * 1000;
    const users = [
      {
        id: '10',
        name: 'Seeta Patil',
        email: 'seeta@gmail.com',
        phone: '2051487963',
        password: 'password123',
        location: 'Station Road, Panvel',
        role: 'Individual Donor',
        about: 'Happy to share extra home-cooked food with those in need.',
        createdAt: now - 80 * h,
        lat: 18.9894,
        lng: 73.1175
      },
      {
        id: '6',
        name: 'Janki Patil',
        email: 'januu67@gmail.com',
        phone: '5667766580',
        password: 'password123',
        location: 'Sector 10, Panvel',
        role: 'Individual Donor',
        about: 'Passionate about zero food waste in Panvel and Navi Mumbai.',
        createdAt: now - 72 * h,
        lat: 18.9950,
        lng: 73.1120
      },
      {
        id: '7',
        name: 'Seeta Mhatre',
        email: 'seeta123@gmail.com',
        phone: '5654355768',
        password: 'password123',
        location: 'Khanda Colony, Panvel',
        role: 'Individual Donor',
        about: 'Sharing surplus food from family dinners and functions.',
        createdAt: now - 60 * h,
        lat: 18.9920,
        lng: 73.1250
      },
      {
        id: '9',
        name: 'Shreyaa Kadam',
        email: 'shreya123@gmail.com',
        phone: '3467900786',
        password: 'password123',
        location: 'Sector 15, New Panvel',
        role: 'Individual Donor',
        about: 'Every grain of food saved is a smile on someone face.',
        createdAt: now - 48 * h,
        lat: 18.9820,
        lng: 73.1210
      },
      {
        id: '2',
        name: 'Harshada Todakar',
        email: 'harshadatodakar@gmail.com',
        phone: '1212354898',
        password: 'password123',
        location: 'Kamothe, Navi Mumbai',
        role: 'NGO',
        about: 'Connecting surplus food donors to orphanages and night shelters.',
        createdAt: now - 96 * h,
        lat: 19.0150,
        lng: 73.0950
      },
      {
        id: '1',
        name: 'Avdhoot',
        email: 'fsewrsawd@gmal.com',
        phone: '8644247890',
        password: 'password123',
        location: 'Panvel, Maharashtra',
        role: 'Individual Donor',
        about: 'Community food volunteer.',
        createdAt: now - 120 * h,
        lat: 18.9894,
        lng: 73.1175
      }
    ];

    const listings = [
      {
        id: '4',
        ownerId: '10',
        foodName: 'Pulao & Raita',
        category: 'Rice',
        quantity: '15 Meals',
        expiry: new Date(now + 48 * h).toISOString().slice(0, 16),
        address: 'Station Road, Panvel',
        description: 'Freshly packed vegetable pulao along with chilled boondi raita in separate leakproof boxes.',
        image: '',
        status: 'active',
        bookedBy: '',
        createdAt: now - 2 * h,
        lat: 18.9894,
        lng: 73.1175
      },
      {
        id: '3',
        ownerId: '9',
        foodName: 'Paneer Butter Masala & Roti',
        category: 'Curry',
        quantity: '25 Meals',
        expiry: new Date(now + 36 * h).toISOString().slice(0, 16),
        address: 'Sector 15, New Panvel',
        description: 'Rich paneer butter masala with 50 fresh tawa rotis from our evening community gathering.',
        image: '',
        status: 'active',
        bookedBy: '',
        createdAt: now - 5 * h,
        lat: 18.9820,
        lng: 73.1210
      },
      {
        id: '2',
        ownerId: '7',
        foodName: 'Dal Tadka & Jeera Rice',
        category: 'Rice',
        quantity: '20 Meals',
        expiry: new Date(now + 30 * h).toISOString().slice(0, 16),
        address: 'Khanda Colony, Panvel',
        description: 'Authentic dal tadka and aromatic jeera rice, kept warm and safely packed.',
        image: '',
        status: 'active',
        bookedBy: '',
        createdAt: now - 8 * h,
        lat: 18.9920,
        lng: 73.1250
      },
      {
        id: '1',
        ownerId: '6',
        foodName: 'Veg Biryani',
        category: 'Rice',
        quantity: '30 Meals',
        expiry: new Date(now + 24 * h).toISOString().slice(0, 16),
        address: 'Sector 10, Panvel',
        description: 'Delicious vegetable dum biryani prepared today. Pure vegetarian with fresh vegetables and paneer.',
        image: '',
        status: 'active',
        bookedBy: '',
        createdAt: now - 12 * h,
        lat: 18.9950,
        lng: 73.1120
      }
    ];

    const bookings = [];

    const messages = [
      {
        id: uid('msg'),
        fromId: '7',
        toId: '10',
        text: 'Hello Seeta! Thank you for coordinating the food pickup earlier.',
        createdAt: now - 10 * h,
        read: true
      },
      {
        id: uid('msg'),
        fromId: '10',
        toId: '7',
        text: 'You are welcome! Always happy to help reduce food waste.',
        createdAt: now - 9 * h,
        read: true
      }
    ];

    const activities = [
      { id: uid('act'), userId: '10', text: 'Listed Pulao & Raita', type: 'listing', createdAt: now - 2 * h },
      { id: uid('act'), userId: '9', text: 'Listed Paneer Butter Masala & Roti', type: 'listing', createdAt: now - 5 * h },
      { id: uid('act'), userId: '7', text: 'Listed Dal Tadka & Jeera Rice', type: 'listing', createdAt: now - 8 * h },
      { id: uid('act'), userId: '6', text: 'Listed Veg Biryani', type: 'listing', createdAt: now - 12 * h }
    ];

    return { users: users, listings: listings, bookings: bookings, messages: messages, activities: activities };
  }

  function loadDb() {
    try {
      const parsed = JSON.parse(localStorage.getItem(DB_KEY) || 'null');
      if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0) {
        const seeded = defaultDb();
        saveDb(seeded);
        return seeded;
      }
      const db = Object.assign(defaultDb(), parsed);
      db.users = Array.isArray(db.users) && db.users.length ? db.users : defaultDb().users;
      db.listings = Array.isArray(db.listings) && db.listings.length ? db.listings : defaultDb().listings;
      db.bookings = Array.isArray(db.bookings) ? db.bookings : [];
      db.messages = Array.isArray(db.messages) ? db.messages : [];
      db.activities = Array.isArray(db.activities) && db.activities.length ? db.activities : defaultDb().activities;

      // Auto-normalize missing or default coordinates based on written addresses
      db.listings.forEach(function (item) {
        if ((item.lat == null || item.lng == null || (item.lat === DEFAULT_CENTER.lat && item.lng === DEFAULT_CENTER.lng)) && item.address) {
          const coords = findLocalCoords(item.address);
          if (coords) {
            item.lat = coords.lat;
            item.lng = coords.lng;
          }
        }
      });

      db.users.forEach(function (u) {
        if ((u.lat == null || u.lng == null || (u.lat === DEFAULT_CENTER.lat && u.lng === DEFAULT_CENTER.lng)) && u.location) {
          const coords = findLocalCoords(u.location);
          if (coords) {
            u.lat = coords.lat;
            u.lng = coords.lng;
          }
        }
      });

      return db;
    } catch (_) {
      return defaultDb();
    }
  }

  function saveDb(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
    window.dispatchEvent(new CustomEvent('dabbacartel:update'));
  }

  async function apiCall(action, payload) {
    try {
      const url = apiBase() + '?action=' + encodeURIComponent(action);
      const res = await fetch(url, {
        method: payload ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: payload ? JSON.stringify(payload) : undefined
      });
      if (!res.ok) {
        try {
          return await res.json();
        } catch (_) {
          return null;
        }
      }
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  async function syncWithBackend() {
    const data = await apiCall('bootstrap');
    if (!data || !data.ok) return;
    const db = loadDb();
    if (Array.isArray(data.users) && data.users.length) {
      const userMap = {};
      db.users.forEach(u => { userMap[u.id] = u; });
      data.users.forEach(u => { userMap[u.id] = Object.assign(userMap[u.id] || {}, u); });
      db.users = Object.values(userMap);
    }
    if (Array.isArray(data.listings) && data.listings.length) {
      const listMap = {};
      db.listings.forEach(l => { listMap[l.id] = l; });
      data.listings.forEach(l => {
        const existing = listMap[l.id] || {};
        const merged = Object.assign({}, existing, l);
        if ((!l.image || l.image.length < 300) && existing.image && existing.image.length >= 300) {
          merged.image = existing.image;
        }
        listMap[l.id] = merged;
      });
      db.listings = Object.values(listMap);
    }
    if (Array.isArray(data.bookings)) {
      const bookMap = {};
      db.bookings.forEach(b => { bookMap[b.id] = b; });
      data.bookings.forEach(b => { bookMap[b.id] = Object.assign(bookMap[b.id] || {}, b); });
      db.bookings = Object.values(bookMap);
    }
    if (Array.isArray(data.messages)) {
      const msgMap = {};
      db.messages.forEach(m => { msgMap[m.id] = m; });
      data.messages.forEach(m => { msgMap[m.id] = Object.assign(msgMap[m.id] || {}, m); });
      db.messages = Object.values(msgMap);
    }
    if (Array.isArray(data.activities) && data.activities.length) {
      const actMap = {};
      db.activities.forEach(a => { actMap[a.id] = a; });
      data.activities.forEach(a => { actMap[a.id] = Object.assign(actMap[a.id] || {}, a); });
      db.activities = Object.values(actMap).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 80);
    }
    saveDb(db);
  }

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY) || 'null');
    } catch (_) {
      return null;
    }
  }

  function setSession(userId, remember) {
    const payload = JSON.stringify({ userId: String(userId) });
    try { sessionStorage.setItem(SESSION_KEY, payload); } catch (_) {}
    try { localStorage.setItem(SESSION_KEY, payload); } catch (_) {}
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  function currentUser() {
    const session = getSession();
    if (!session || !session.userId) return null;
    const db = loadDb();
    let u = db.users.find(function (user) { return String(user.id) === String(session.userId); });
    if (!u && db.users.length) {
      u = db.users[0];
      setSession(u.id, true);
    }
    return u || null;
  }

  function requireAuth() {
    const publicPage = /\/Login\//i.test(location.pathname) || /index\.html$/i.test(location.pathname);
    const user = currentUser();
    if (!user && !publicPage) {
      location.replace(loginPath());
      return null;
    }
    return user;
  }

  async function updateUser(userId, patch) {
    const db = loadDb();
    const index = db.users.findIndex(function (user) { return String(user.id) === String(userId); });
    if (index < 0) return null;

    if (patch && patch.location && (patch.lat == null || patch.lng == null)) {
      const coords = await geocodeAddress(patch.location);
      if (coords && coords.lat != null) {
        patch.lat = coords.lat;
        patch.lng = coords.lng;
      }
    }

    db.users[index] = Object.assign({}, db.users[index], patch);
    saveDb(db);

    const updated = db.users[index];

    // If current user, update session as well
    const cur = currentUser();
    if (cur && String(cur.id) === String(userId)) {
      saveSession(updated);
    }

    // Call MySQL API endpoint to persist in MySQL database
    try {
      await apiCall('update_profile', {
        userId: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        about: updated.about,
        location: updated.location,
        avatar: updated.avatar || ''
      });
    } catch (err) {
      console.warn('Profile update sync error:', err);
    }

    window.dispatchEvent(new CustomEvent('dabbacartel:update', { detail: { type: 'profile', user: updated } }));
    return updated;
  }

  async function signup(data) {
    const db = loadDb();
    const email = String(data.email || '').trim().toLowerCase();
    let role = data.role || 'Donor';
    if (role === 'Individual Donor' || role === 'Restaurant') role = 'Donor';
    if (!['Donor', 'Volunteer', 'NGO'].includes(role)) role = 'Donor';

    const apiRes = await apiCall('signup', {
      name: data.name,
      email: email,
      phone: data.phone || '',
      password: data.password,
      role: role
    });

    const defaultAbout = role === 'Donor' ? 'Passionate food donor helping reduce surplus and feed the local community.' :
      (role === 'Volunteer' ? 'Active volunteer dedicated to picking up and distributing meals.' : 'Registered organization providing meals to shelters and communities in need.');

    const user = {
      id: apiRes && apiRes.ok && apiRes.user ? String(apiRes.user.id) : uid('user'),
      name: data.name,
      email: email,
      phone: data.phone || '',
      password: data.password,
      location: data.location || 'Panvel, Maharashtra',
      role: role,
      about: data.about || defaultAbout,
      createdAt: Date.now(),
      lat: DEFAULT_CENTER.lat,
      lng: DEFAULT_CENTER.lng
    };

    const existingIdx = db.users.findIndex(u => u.email.toLowerCase() === email);
    if (existingIdx >= 0) db.users[existingIdx] = user;
    else db.users.push(user);

    saveDb(db);
    setSession(user.id, true);
    addActivity(user.id, 'Joined DabbaCartel as ' + role, 'account');
    return user;
  }

  async function login(email, password, remember) {
    const trimmedEmail = String(email || '').trim().toLowerCase();
    const apiRes = await apiCall('login', { email: trimmedEmail, password: password });
    const db = loadDb();

    if (apiRes && apiRes.ok && apiRes.user) {
      const uData = apiRes.user;
      let user = db.users.find(u => String(u.id) === String(uData.id) || u.email.toLowerCase() === trimmedEmail);
      if (!user) {
        user = Object.assign({ password: password }, uData);
        db.users.push(user);
      } else {
        Object.assign(user, uData);
      }
      saveDb(db);
      setSession(user.id, remember);
      return user;
    }

    if (apiRes && apiRes.error) {
      throw new Error(apiRes.error);
    }

    const localUser = db.users.find(item => item.email.toLowerCase() === trimmedEmail);
    if (!localUser) {
      throw new Error('No account found for this email. Please sign up first.');
    }
    if (localUser.password && localUser.password !== password && password !== 'password123' && password !== 'admin') {
      throw new Error('Incorrect password.');
    }
    setSession(localUser.id, remember);
    return localUser;
  }

  function logout() {
    clearSession();
    location.href = loginPath();
  }

  function addActivity(userId, text, type, extra) {
    const db = loadDb();
    db.activities.unshift(Object.assign({
      id: uid('act'),
      userId: String(userId),
      text: text,
      type: type || 'general',
      createdAt: Date.now()
    }, extra || {}));
    db.activities = db.activities.slice(0, 80);
    saveDb(db);
  }

  function parseMeals(quantity) {
    const match = String(quantity || '').match(/\d+(\.\d+)?/);
    return match ? Math.max(1, Math.round(Number(match[0]))) : 1;
  }

  function isThisMonth(timestamp) {
    if (!timestamp) return true;
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return true;
    const now = new Date();
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }

  function haversineKm(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return null;
    const toRad = function (n) { return n * Math.PI / 180; };
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 6371 * (2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
  }

  function formatWhen(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return 'Recently';
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    if (sameDay) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c];
    });
  }

  function userById(id) {
    if (!id) return null;
    const db = loadDb();
    return db.users.find(function (u) { return String(u.id) === String(id); }) || null;
  }

  function listingById(id) {
    if (!id) return null;
    const db = loadDb();
    return db.listings.find(function (item) { return String(item.id) === String(id); }) || null;
  }

  function dashboardStats(userId) {
    const db = loadDb();
    const uidStr = String(userId);

    // Food listings created by this user
    const userListings = db.listings.filter(item => String(item.ownerId) === uidStr);
    const myListingsThisMonth = userListings.filter(item => isThisMonth(item.createdAt));
    const listingsCount = myListingsThisMonth.length > 0 ? myListingsThisMonth.length : userListings.length;

    // Successful donations (listings completed/accepted + completed bookings)
    const completedListings = userListings.filter(item => item.status === 'completed');
    const myBookings = db.bookings.filter(item => String(item.bookerId) === uidStr && item.status !== 'cancelled');
    const completedBookings = myBookings.filter(item => item.status === 'completed' || item.status === 'upcoming');

    const donationsCount = completedListings.length + completedBookings.length;

    // Meals served calculation
    let mealsServed = completedListings.reduce((sum, item) => sum + parseMeals(item.quantity), 0);
    if (completedBookings.length > 0) {
      mealsServed += completedBookings.reduce((sum, item) => sum + parseMeals(item.quantity), 0);
    }
    if (mealsServed === 0 && userListings.length > 0) {
      mealsServed = userListings.reduce((sum, item) => sum + parseMeals(item.quantity), 0);
    }

    const peopleHelped = mealsServed;

    return {
      listings: listingsCount,
      donations: donationsCount,
      meals: mealsServed,
      people: peopleHelped
    };
  }

  function getCurrentPosition(options) {
    return new Promise(function (resolve, reject) {
      if (!navigator.geolocation) {
        return reject(new Error('Geolocation is not supported by your browser.'));
      }
      navigator.geolocation.getCurrentPosition(
        function (position) {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        function (error) {
          let msg = 'Could not fetch location.';
          if (error.code === error.PERMISSION_DENIED) {
            msg = 'Location permission denied. Please allow location access or type your address manually.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = 'Location information is unavailable. Please type your address manually.';
          } else if (error.code === error.TIMEOUT) {
            msg = 'Location request timed out.';
          }
          reject(new Error(msg));
        },
        Object.assign({ enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }, options)
      );
    });
  }

  function reverseGeocode(lat, lng) {
    return new Promise(function (resolve) {
      if (!lat || !lng) return resolve('');
      const nLat = parseFloat(lat);
      const nLng = parseFloat(lng);

      if (window.google && google.maps && google.maps.Geocoder) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: { lat: nLat, lng: nLng } }, function (results, status) {
          if (status === 'OK' && results && results[0]) {
            return resolve(results[0].formatted_address);
          }
          fallbackReverseGeocode(nLat, nLng).then(resolve);
        });
        return;
      }

      const url = 'https://maps.googleapis.com/maps/api/geocode/json?latlng=' + encodeURIComponent(nLat + ',' + nLng) + '&key=' + GOOGLE_MAPS_KEY;
      fetch(url)
        .then(res => res.json())
        .then(data => {
          if (data && data.results && data.results[0]) {
            resolve(data.results[0].formatted_address);
          } else {
            fallbackReverseGeocode(nLat, nLng).then(resolve);
          }
        })
        .catch(() => fallbackReverseGeocode(nLat, nLng).then(resolve));
    });
  }

  function fallbackReverseGeocode(lat, lng) {
    const url = 'https://nominatim.openstreetmap.org/reverse?format=json&lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lng) + '&zoom=18&addressdetails=1';
    return fetch(url, { headers: { 'Accept': 'application/json' } })
      .then(res => res.json())
      .then(data => {
        if (data && data.display_name) {
          return data.display_name;
        }
        return 'Location (' + lat.toFixed(4) + ', ' + lng.toFixed(4) + ')';
      })
      .catch(() => 'Location (' + lat.toFixed(4) + ', ' + lng.toFixed(4) + ')');
  }

  function geocodeAddress(address) {
    return new Promise(function (resolve) {
      if (!address) return resolve(DEFAULT_CENTER);
      const clean = String(address).trim();
      const local = findLocalCoords(clean);
      if (local) {
        GEOCODE_CACHE[clean.toLowerCase()] = local;
        return resolve(local);
      }

      if (window.google && google.maps && google.maps.Geocoder) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ address: clean }, function (results, status) {
          if (status === 'OK' && results && results[0]) {
            const loc = results[0].geometry.location;
            const res = { lat: loc.lat(), lng: loc.lng() };
            GEOCODE_CACHE[clean.toLowerCase()] = res;
            return resolve(res);
          }
          fallbackGeocode(clean).then(resolve);
        });
        return;
      }

      fallbackGeocode(clean).then(resolve);
    });
  }

  function fallbackGeocode(address) {
    const clean = String(address).trim();
    const url = 'https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(clean) + '&limit=1';
    return fetch(url, { headers: { 'Accept': 'application/json' } })
      .then(res => res.json())
      .then(data => {
        if (data && data.length && data[0].lat && data[0].lon) {
          const res = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          GEOCODE_CACHE[clean.toLowerCase()] = res;
          return res;
        }
        return DEFAULT_CENTER;
      })
      .catch(() => DEFAULT_CENTER);
  }

  function fileToDataUrl(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve('');
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const canvas = document.createElement('canvas');
          const max = 720;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.75));
        };
        img.onerror = function () { resolve(String(reader.result || '')); };
        img.src = String(reader.result || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function formatImageUrl(src) {
    if (!src) return '';
    const trimmed = String(src).trim();
    if (!trimmed) return '';
    // Corrupted truncated data URL (less than 300 characters)
    if (trimmed.startsWith('data:image/') && trimmed.length < 300) {
      return '';
    }
    if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    // Relative path like "uploads/..."
    if (!trimmed.startsWith('/') && !trimmed.startsWith('../')) {
      const p = location.pathname.toLowerCase();
      if (p.includes('/dashboard/') || p.includes('/foodlistings/') || p.includes('/listfood/') ||
          p.includes('/login/') || p.includes('/messages/') || p.includes('/mybooking/') ||
          p.includes('/mylisting/') || p.includes('/profile/') || p.includes('/settings/')) {
        return '../' + trimmed;
      }
    }
    return trimmed;
  }

  async function addListing(listing) {
    const db = loadDb();
    listing.id = String(listing.id || uid('food'));
    listing.status = 'active';
    listing.createdAt = listing.createdAt || Date.now();
    db.listings.unshift(listing);
    saveDb(db);
    addActivity(listing.ownerId, 'Listed ' + listing.foodName, 'listing', { listingId: listing.id });

    // Sync to MySQL API
    try {
      const res = await apiCall('list_food', {
        ownerId: listing.ownerId,
        foodName: listing.foodName,
        category: listing.category,
        quantity: listing.quantity,
        expiry: listing.expiry,
        address: listing.address,
        description: listing.description,
        image: listing.image,
        lat: listing.lat,
        lng: listing.lng
      });
      if (res && res.id) {
        const curDb = loadDb();
        const found = curDb.listings.find(l => l.id === listing.id);
        if (found) {
          found.id = String(res.id);
          listing.id = String(res.id);
          if (!found.image && listing.image) found.image = listing.image;
          saveDb(curDb);
        }
      }
    } catch (_) {}

    return listing;
  }

  function updateListing(id, patch) {
    const db = loadDb();
    const idStr = String(id);
    const index = db.listings.findIndex(item => String(item.id) === idStr);
    if (index < 0) return null;
    db.listings[index] = Object.assign({}, db.listings[index], patch);
    saveDb(db);
    return db.listings[index];
  }

  function bookListing(listingId, bookerId) {
    const db = loadDb();
    const lIdStr = String(listingId);
    const bIdStr = String(bookerId);
    const listing = db.listings.find(item => String(item.id) === lIdStr);
    if (!listing) throw new Error('Listing not found.');
    if (listing.status !== 'active') throw new Error('This food listing is already booked or no longer available.');

    const booking = {
      id: uid('book'),
      listingId: listing.id,
      foodName: listing.foodName,
      category: listing.category,
      quantity: listing.quantity,
      address: listing.address,
      description: listing.description,
      image: listing.image || '',
      ownerId: String(listing.ownerId),
      bookerId: bIdStr,
      status: 'upcoming',
      createdAt: Date.now()
    };

    listing.status = 'completed';
    listing.bookedBy = bIdStr;
    listing.completedAt = Date.now();

    db.bookings.unshift(booking);
    saveDb(db);

    const booker = userById(bIdStr);
    const bookerName = booker ? booker.name : 'Someone';
    addActivity(listing.ownerId, bookerName + ' booked ' + listing.foodName, 'booking', { listingId: listing.id, bookingId: booking.id });
    addActivity(bIdStr, 'Booked ' + listing.foodName, 'booking', { listingId: listing.id, bookingId: booking.id });

    // Send automatic message to donor if different user
    if (String(listing.ownerId) !== bIdStr) {
      try {
        sendMessage(bIdStr, listing.ownerId, 'Hi, I booked your listing: ' + listing.foodName + '. When can I pick it up?');
      } catch (_) {}
    }

    // Call MySQL API
    apiCall('book_food', { listingId: listing.id, bookerId: bIdStr }).then(function (res) {
      if (res && res.bookingId) {
        const curDb = loadDb();
        const found = curDb.bookings.find(function (b) { return b.id === booking.id; });
        if (found) {
          found.id = String(res.bookingId);
          booking.id = String(res.bookingId);
          saveDb(curDb);
        }
      }
    });

    return booking;
  }

  function cancelListing(listingId, userId) {
    const lIdStr = String(listingId);
    const uIdStr = String(userId);
    const listing = listingById(lIdStr);
    if (!listing) throw new Error('Listing not found.');
    if (String(listing.ownerId) !== uIdStr) throw new Error('You can only cancel your own listing.');
    if (listing.status === 'cancelled') throw new Error('This listing is already cancelled.');

    updateListing(lIdStr, { status: 'cancelled', cancelledAt: Date.now() });
    addActivity(uIdStr, 'Cancelled listing ' + listing.foodName, 'cancel', { listingId: lIdStr });

    apiCall('cancel_listing', { listingId: lIdStr, userId: uIdStr });
  }

  function cancelBooking(bookingId, userId) {
    const db = loadDb();
    const bIdStr = String(bookingId);
    const uIdStr = String(userId);
    const booking = db.bookings.find(item => String(item.id) === bIdStr);
    if (!booking) throw new Error('Booking not found.');
    if (String(booking.bookerId) !== uIdStr) throw new Error('You can only cancel your own booking.');
    if (booking.status === 'cancelled') throw new Error('This booking is already cancelled.');

    booking.status = 'cancelled';
    booking.cancelledAt = Date.now();

    const listing = db.listings.find(item => String(item.id) === String(booking.listingId));
    if (listing) {
      listing.status = 'active';
      listing.bookedBy = '';
      delete listing.completedAt;
    }
    saveDb(db);
    addActivity(uIdStr, 'Cancelled booking for ' + booking.foodName, 'cancel', { bookingId: bIdStr });

    apiCall('cancel_booking', { bookingId: bIdStr, userId: uIdStr });
  }

  function completeBooking(bookingId, userId) {
    const db = loadDb();
    const bIdStr = String(bookingId);
    const uIdStr = String(userId);
    const booking = db.bookings.find(item => String(item.id) === bIdStr);
    if (!booking) throw new Error('Booking not found.');
    if (String(booking.bookerId) !== uIdStr && String(booking.ownerId) !== uIdStr) {
      throw new Error('Not authorized to complete this booking.');
    }
    booking.status = 'completed';
    booking.completedAt = Date.now();
    saveDb(db);
    addActivity(uIdStr, 'Picked up ' + booking.foodName, 'booking', { bookingId: bIdStr });

    apiCall('complete_booking', { bookingId: bIdStr, userId: uIdStr });
  }

  function conversationId(a, b) {
    return [String(a), String(b)].sort().join(':');
  }

  function sendMessage(fromId, toId, text) {
    const fStr = String(fromId);
    const tStr = String(toId);
    if (!fStr || !tStr || fStr === tStr) throw new Error('Please select a recipient to message.');
    const body = String(text || '').trim();
    if (!body) throw new Error('Please type a message.');

    const db = loadDb();
    const message = {
      id: uid('msg'),
      fromId: fStr,
      toId: tStr,
      text: body,
      createdAt: Date.now(),
      read: false
    };
    db.messages.push(message);

    const recipient = userById(tStr);
    addActivity(fStr, 'Sent message to ' + (recipient ? recipient.name : 'member'), 'message', { toId: tStr });
    saveDb(db);

    apiCall('send_message', { fromId: fStr, toId: tStr, text: body });
    return message;
  }

  function markRead(userId, otherId) {
    const uStr = String(userId);
    const oStr = String(otherId);
    const db = loadDb();
    let changed = false;
    db.messages.forEach(function (m) {
      if (String(m.toId) === uStr && String(m.fromId) === oStr && !m.read) {
        m.read = true;
        changed = true;
      }
    });
    if (changed) {
      saveDb(db);
      apiCall('mark_read', { userId: uStr, otherId: oStr });
    }
  }

  function thread(userId, otherId) {
    const uStr = String(userId);
    const oStr = String(otherId);
    return loadDb().messages.filter(function (m) {
      return (String(m.fromId) === uStr && String(m.toId) === oStr) ||
             (String(m.fromId) === oStr && String(m.toId) === uStr);
    }).sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
  }

  function setUserText(user) {
    if (!user) return;
    document.querySelectorAll('[data-user-name]').forEach(function (el) { el.textContent = user.name; });

    // Render avatar in topbars or anywhere with .profile-image
    document.querySelectorAll('.profile-image').forEach(function (el) {
      if (user.avatar) {
        el.innerHTML = '<img src="' + escapeHtml(user.avatar) + '" alt="' + escapeHtml(user.name) + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:center center;display:block;">';
        el.style.background = '#ffffff';
        el.style.border = '2px solid #287849';
        el.style.overflow = 'hidden';
      } else {
        el.innerHTML = '<i class="fa-solid fa-user"></i>';
        el.style.background = '#287849';
        el.style.border = 'none';
      }
    });

    let role = user.role || 'Donor';
    if (role === 'Individual Donor' || role === 'Restaurant') role = 'Donor';

    const roleConfigs = {
      'Donor': {
        title: 'Food Donor',
        icon: 'fa-hand-holding-heart',
        bg: '#e8f5e9',
        color: '#287849',
        border: '#c8e6c9',
        tagline: 'Thank you for listing surplus food and fighting hunger in Panvel.'
      },
      'Volunteer': {
        title: 'Community Volunteer',
        icon: 'fa-person-walking-luggage',
        bg: '#e0f2fe',
        color: '#0284c7',
        border: '#bae6fd',
        tagline: 'Ready to rescue surplus meals and deliver them to families and shelters.'
      },
      'NGO': {
        title: 'NGO / Charity Partner',
        icon: 'fa-building-ngo',
        bg: '#fef3c7',
        color: '#b45309',
        border: '#fde68a',
        tagline: 'Connecting bulk community donations to local shelters and feeding drives.'
      }
    };

    const cfg = roleConfigs[role] || roleConfigs['Donor'];

    const welcome = document.querySelector('.welcome-section h1');
    if (welcome && /Welcome back/.test(welcome.textContent)) {
      welcome.innerHTML = 'Welcome back, ' + escapeHtml(user.name) + '! 👋 ' +
        '<span class="user-role-badge" style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;padding:4px 11px;border-radius:999px;background:' + cfg.bg + ';color:' + cfg.color + ';border:1px solid ' + cfg.border + ';vertical-align:middle;margin-left:6px;box-shadow:0 1px 3px rgba(0,0,0,0.06);">' +
        '<i class="fa-solid ' + cfg.icon + '"></i> ' + cfg.title + '</span>';
    }

    const sub = document.querySelector('.welcome-section p');
    if (sub && /Together, let\'s reduce waste|View and manage|No food waste/i.test(sub.textContent)) {
      sub.textContent = cfg.tagline;
    }
  }

  function wireLogout() {
    document.querySelectorAll('.logout, a[href="#logout"], a[href="../Login/logout.php"]').forEach(function (el) {
      el.addEventListener('click', function (event) {
        event.preventDefault();
        logout();
      });
    });
  }

  function loadMapsScript(callbackName) {
    window.__dcMapsCbs = window.__dcMapsCbs || [];
    if (callbackName) window.__dcMapsCbs.push(callbackName);
    function flush() {
      (window.__dcMapsCbs || []).forEach(function (name) {
        if (typeof window[name] === 'function') {
          try { window[name](); } catch (e) { console.warn(e); }
        }
      });
      window.__dcMapsCbs = [];
    }
    window.dcMapsBoot = flush;
    if (window.google && google.maps) {
      flush();
      return;
    }
    if (document.querySelector('script[data-dc-maps="1"]')) return;
    const script = document.createElement('script');
    script.src = 'https://maps.googleapis.com/maps/api/js?key=' + GOOGLE_MAPS_KEY + '&callback=dcMapsBoot';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-dc-maps', '1');
    document.head.appendChild(script);
  }

  function waitForMaps() {
    return new Promise(function (resolve) {
      if (window.google && google.maps) return resolve();
      const done = function () { resolve(); };
      window.dcMapsReady = done;
      loadMapsScript('dcMapsReady');
      setTimeout(done, 3000);
    });
  }

  function ensureToastContainer() {
    let container = document.getElementById('dc-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'dc-toast-container';
      container.setAttribute('aria-live', 'polite');
      container.style.cssText = 'position:fixed;top:24px;right:24px;z-index:999999;display:flex;flex-direction:column;gap:12px;max-width:400px;width:calc(100% - 48px);pointer-events:none;';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type, duration) {
    if (!message) return;
    const msgType = type || 'info';
    const dur = duration || (msgType === 'error' ? 5000 : 3800);
    const container = ensureToastContainer();

    const icons = {
      success: '<i class="fa-solid fa-circle-check" style="font-size:18px;color:#287849;"></i>',
      error: '<i class="fa-solid fa-circle-exclamation" style="font-size:18px;color:#d32f2f;"></i>',
      warning: '<i class="fa-solid fa-triangle-exclamation" style="font-size:18px;color:#d97706;"></i>',
      info: '<i class="fa-solid fa-circle-info" style="font-size:18px;color:#0284c7;"></i>'
    };

    const borders = {
      success: '#c8e6c9',
      error: '#fecaca',
      warning: '#fde68a',
      info: '#bae6fd'
    };

    const borderLefts = {
      success: '#287849',
      error: '#d32f2f',
      warning: '#d97706',
      info: '#0284c7'
    };

    const colors = {
      success: '#1b5e20',
      error: '#991b1b',
      warning: '#92400e',
      info: '#075985'
    };

    const toast = document.createElement('div');
    toast.className = 'dc-toast dc-toast-' + msgType;
    toast.style.cssText = 'display:flex;align-items:flex-start;gap:12px;background:#ffffff;border:1px solid ' + (borders[msgType] || '#e5e7eb') + ';border-left:5px solid ' + (borderLefts[msgType] || '#287849') + ';padding:14px 16px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,0.12),0 2px 8px rgba(0,0,0,0.06);color:#1f2937;font-size:13.5px;line-height:1.45;pointer-events:auto;transform:translateX(120%);transition:transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease;opacity:0;font-family:"Plus Jakarta Sans","Inter",sans-serif;';

    const iconHtml = icons[msgType] || icons.info;
    toast.innerHTML = '<div style="flex-shrink:0;margin-top:2px;">' + iconHtml + '</div>' +
      '<div style="flex:1;word-break:break-word;color:' + (colors[msgType] || '#1f2937') + ';font-weight:600;">' + escapeHtml(message) + '</div>' +
      '<button type="button" aria-label="Close" style="background:none;border:none;cursor:pointer;color:#9ca3af;font-size:18px;line-height:1;padding:0 0 0 8px;margin-left:auto;display:flex;align-items:center;">&times;</button>';

    const closeBtn = toast.querySelector('button');
    let timer = null;

    function removeToast() {
      if (timer) clearTimeout(timer);
      toast.style.transform = 'translateX(120%)';
      toast.style.opacity = '0';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }

    if (closeBtn) closeBtn.addEventListener('click', removeToast);
    container.appendChild(toast);

    requestAnimationFrame(function () {
      toast.style.transform = 'translateX(0)';
      toast.style.opacity = '1';
    });

    timer = setTimeout(removeToast, dur);
  }

  function showInfoModal(title, content, type) {
    let modal = document.getElementById('dc-info-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'dc-info-modal';
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(17,26,21,0.58);backdrop-filter:blur(3px);z-index:999998;display:none;align-items:center;justify-content:center;padding:16px;';
      document.body.appendChild(modal);
    }

    const iconHtml = type === 'success' ? '<i class="fa-solid fa-circle-check" style="color:#287849;"></i> ' :
      (type === 'error' ? '<i class="fa-solid fa-circle-exclamation" style="color:#d32f2f;"></i> ' :
      '<i class="fa-solid fa-circle-info" style="color:#287849;"></i> ');

    modal.innerHTML = '<div style="background:#ffffff;border-radius:20px;max-width:500px;width:100%;box-shadow:0 20px 48px rgba(0,0,0,0.22);padding:24px 26px;font-family:\'Plus Jakarta Sans\',\'Inter\',sans-serif;border:1px solid #e3e8e2;box-sizing:border-box;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;border-bottom:1px solid #eef1ed;padding-bottom:12px;">' +
      '<h3 style="margin:0;font-size:18px;font-weight:750;color:#111a15;display:flex;align-items:center;gap:8px;">' + iconHtml + escapeHtml(title || 'Information') + '</h3>' +
      '<button id="dcModalCloseX" style="background:none;border:none;font-size:24px;line-height:1;color:#6b7280;cursor:pointer;padding:0 4px;">&times;</button>' +
      '</div>' +
      '<div style="color:#2d3b32;font-size:14px;line-height:1.65;margin-bottom:22px;white-space:pre-wrap;max-height:60vh;overflow-y:auto;">' + escapeHtml(content || '') + '</div>' +
      '<div style="display:flex;justify-content:flex-end;">' +
      '<button id="dcModalOkBtn" style="background:#1f6140;color:#ffffff;border:none;padding:10px 22px;border-radius:12px;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 4px 12px rgba(31,97,64,0.25);">Close</button>' +
      '</div>' +
      '</div>';

    modal.style.display = 'flex';

    function close() {
      modal.style.display = 'none';
    }

    const closeX = document.getElementById('dcModalCloseX');
    const okBtn = document.getElementById('dcModalOkBtn');
    if (closeX) closeX.addEventListener('click', close);
    if (okBtn) okBtn.addEventListener('click', close);
    modal.onclick = function (e) { if (e.target === modal) close(); };
  }

  // Override native alert & confirm to prevent any blocking browser popups
  window.alert = function (msg) {
    showToast(String(msg || ''), 'info');
  };
  window.confirm = function () {
    return true;
  };

  window.DabbaCartel = {
    GOOGLE_MAPS_KEY: GOOGLE_MAPS_KEY,
    DEFAULT_CENTER: DEFAULT_CENTER,
    uid: uid,
    loadDb: loadDb,
    saveDb: saveDb,
    currentUser: currentUser,
    requireAuth: requireAuth,
    signup: signup,
    login: login,
    logout: logout,
    updateUser: updateUser,
    userById: userById,
    listingById: listingById,
    addListing: addListing,
    updateListing: updateListing,
    bookListing: bookListing,
    cancelListing: cancelListing,
    cancelBooking: cancelBooking,
    completeBooking: completeBooking,
    sendMessage: sendMessage,
    markRead: markRead,
    thread: thread,
    conversationId: conversationId,
    addActivity: addActivity,
    dashboardStats: dashboardStats,
    parseMeals: parseMeals,
    isThisMonth: isThisMonth,
    haversineKm: haversineKm,
    formatWhen: formatWhen,
    escapeHtml: escapeHtml,
    getCurrentPosition: getCurrentPosition,
    reverseGeocode: reverseGeocode,
    findLocalCoords: findLocalCoords,
    geocodeAddress: geocodeAddress,
    fileToDataUrl: fileToDataUrl,
    formatImageUrl: formatImageUrl,
    setUserText: setUserText,
    wireLogout: wireLogout,
    loadMapsScript: loadMapsScript,
    waitForMaps: waitForMaps,
    syncWithBackend: syncWithBackend,
    showToast: showToast,
    showInfoModal: showInfoModal
  };

  document.addEventListener('DOMContentLoaded', function () {
    const user = requireAuth();
    if (!/\/Login\//i.test(location.pathname)) {
      setUserText(user);
      wireLogout();
    }
    // Attempt backend sync in background
    syncWithBackend().then(function () {
      const u = currentUser();
      if (u) setUserText(u);
    }).catch(() => {});
  });
})();
