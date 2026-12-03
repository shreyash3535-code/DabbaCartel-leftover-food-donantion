document.addEventListener('DOMContentLoaded', () => {
  const DC = window.DabbaCartel;
  if (!DC) return;
  const me = DC.currentUser();
  if (!me) return;

  const list = document.getElementById('conversationList') || document.querySelector('.messages-area');
  const threadBox = document.getElementById('threadMessages');
  const threadTitle = document.getElementById('threadTitle');
  const input = document.getElementById('messageInput');
  const send = document.getElementById('sendMessage');
  const search = document.getElementById('searchMessages');
  const params = new URLSearchParams(location.search);
  let selectedId = params.get('user') || '';
  let filter = 'all';

  document.querySelectorAll('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    renderList();
  }));

  if (search) search.addEventListener('input', renderList);
  if (send) send.addEventListener('click', sendCurrent);
  if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sendCurrent(); } });

  list.addEventListener('click', event => {
    const card = event.target.closest('[data-user-id]');
    if (!card) return;
    selectedId = card.dataset.userId;
    DC.markRead(me.id, selectedId);
    renderList();
    renderThread();
    if (input) input.focus();
  });

  function people() {
    const db = DC.loadDb();
    return db.users.filter(user => String(user.id) !== String(me.id));
  }

  function lastMessage(otherId) {
    const notes = DC.thread(me.id, otherId);
    return notes[notes.length - 1] || null;
  }

  function unreadCount(otherId) {
    return DC.loadDb().messages.filter(message => String(message.fromId) === String(otherId) && String(message.toId) === String(me.id) && !message.read).length;
  }

  function matchesFilter(user) {
    const unread = unreadCount(user.id) > 0;
    const role = String(user.role || 'donor').toLowerCase();
    if (filter === 'unread') return unread;
    if (filter === 'donor') return role.includes('donor');
    if (filter === 'ngo') return role.includes('ngo');
    if (filter === 'volunteer') return role.includes('vol');
    return true;
  }

  function renderList() {
    const q = (search && search.value || '').toLowerCase().trim();
    const rows = people().filter(user => {
      if (!matchesFilter(user)) return false;
      if (!q) return true;
      const last = lastMessage(user.id);
      return (user.name + ' ' + user.email + ' ' + (last ? last.text : '')).toLowerCase().includes(q);
    }).sort((a, b) => {
      const la = lastMessage(a.id);
      const lb = lastMessage(b.id);
      return ((lb && lb.createdAt) || 0) - ((la && la.createdAt) || 0);
    });

    if (!rows.length) {
      list.innerHTML = '<div class="empty-messages" style="padding:32px 16px;text-align:center;color:#888;">' +
        '<i class="fa-regular fa-comments" style="font-size:32px;display:block;margin-bottom:8px;color:#287849;"></i>' +
        '<h3 style="font-size:16px;">No users found</h3>' +
        '<p style="font-size:12px;">When new members register, they will appear here to message.</p>' +
        '</div>';
      return;
    }

    if (!selectedId && rows.length > 0) {
      selectedId = String(rows[0].id);
    }

    list.innerHTML = rows.map(user => {
      const uIdStr = String(user.id);
      const last = lastMessage(uIdStr);
      const unread = unreadCount(uIdStr);
      const isSelected = String(selectedId) === uIdStr;

      return '<div class="message-card' + (unread ? ' unread' : '') + (isSelected ? ' active-thread' : '') + '" data-user-id="' + uIdStr + '" data-type="' + DC.escapeHtml(String(user.role || 'donor').toLowerCase()) + '" data-read="' + (unread ? 'false' : 'true') + '" style="cursor:pointer;">' +
        '<div class="message-avatar"><i class="fa-solid fa-user"></i></div>' +
        '<div class="message-info">' +
        '<div class="message-header"><h3>' + DC.escapeHtml(user.name) + '</h3><span>' + (last ? DC.formatWhen(last.createdAt) : '') + '</span></div>' +
        '<p class="message-type">' + DC.escapeHtml(user.role || 'Member') + (unread ? ' · ' + unread + ' new' : '') + '</p>' +
        '<p class="message-text">' + DC.escapeHtml(last ? last.text : 'Click to start conversation') + '</p>' +
        '</div>' +
        '</div>';
    }).join('');
  }

  function renderThread() {
    const other = selectedId ? DC.userById(selectedId) : null;
    if (threadTitle) {
      if (other) {
        threadTitle.innerHTML = '<span>' + DC.escapeHtml(other.name) + '</span> <small style="font-size:12px;font-weight:normal;color:#666;">(' + DC.escapeHtml(other.role || 'Member') + ' · ' + DC.escapeHtml(other.location || 'Panvel') + ')</small>';
      } else {
        threadTitle.textContent = 'Select a person to message';
      }
    }

    if (!threadBox) return;

    if (!other) {
      threadBox.innerHTML = '<div class="empty-messages" style="padding:48px;text-align:center;color:#888;">' +
        '<i class="fa-regular fa-comment-dots" style="font-size:36px;margin-bottom:10px;display:block;color:#287849;"></i>' +
        '<p>Select a member from the list to start messaging.</p>' +
        '</div>';
      return;
    }

    const notes = DC.thread(me.id, other.id);

    threadBox.innerHTML = notes.length ? notes.map(message => {
      const mine = String(message.fromId) === String(me.id);
      return '<div class="thread-bubble ' + (mine ? 'mine' : 'theirs') + '">' +
        '<strong>' + (mine ? 'You' : DC.escapeHtml(other.name)) + '</strong>' +
        '<p>' + DC.escapeHtml(message.text) + '</p>' +
        '<span>' + DC.formatWhen(message.createdAt) + '</span>' +
        '</div>';
    }).join('') : '<div class="empty-messages" style="padding:48px;text-align:center;color:#888;">' +
      '<p>No messages yet with ' + DC.escapeHtml(other.name) + '. Type below to say hello!</p>' +
      '</div>';

    threadBox.scrollTop = threadBox.scrollHeight;
  }

  function sendCurrent() {
    if (!selectedId) {
      if (DC.showToast) DC.showToast('Select a member from the list first.', 'warning');
      return;
    }
    const text = input.value.trim();
    if (!text) return;

    try {
      DC.sendMessage(me.id, selectedId, text);
      input.value = '';
      renderList();
      renderThread();
    } catch (error) {
      if (DC.showToast) DC.showToast(error.message || 'Failed to send message.', 'error');
    }
  }

  window.addEventListener('dabbacartel:update', () => {
    renderList();
    renderThread();
  });

  if (selectedId) DC.markRead(me.id, selectedId);
  renderList();
  renderThread();
});
