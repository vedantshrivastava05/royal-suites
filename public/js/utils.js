/* =============================================
   ROYAL SUITES v2 — Shared Frontend Utilities
   ============================================= */

// ---- API Base ----
const API = {
  base: '/api',

  async get(path, token) {
    const res = await fetch(this.base + path, {
      headers: token ? { Authorization: 'Bearer ' + token } : {}
    });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async post(path, body, token) {
    const res = await fetch(this.base + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async patch(path, body, token) {
    const res = await fetch(this.base + path, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async put(path, body, token) {
    const res = await fetch(this.base + path, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async del(path, token) {
    const res = await fetch(this.base + path, {
      method: 'DELETE',
      headers: token ? { Authorization: 'Bearer ' + token } : {}
    });
    if (!res.ok) throw await res.json();
    return res.json();
  }
};

// ---- Toast ----
function showToast(msg, type = 'success', duration = 3500) {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    c.className = 'toast-container';
    document.body.appendChild(c);
  }
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.innerHTML = `<span>${icons[type] || '✓'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => {
    t.style.animation = 'fadeOut 0.3s ease forwards';
    setTimeout(() => t.remove(), 300);
  }, duration);
}

// ---- Formatters ----
function fmtCurrency(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN');
}

function fmtTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function timeSince(iso) {
  if (!iso) return 'Just now';
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return m + 'm ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h ago';
  return Math.floor(h / 24) + 'd ago';
}

function statusBadge(status) {
  const labels = {
    pending: 'Pending', processing: 'Processing', delivered: 'Delivered',
    completed: 'Completed', open: 'Open', 'in-progress': 'In Progress',
    resolved: 'Resolved', cancelled: 'Cancelled'
  };
  return `<span class="badge badge-${status}">${labels[status] || status}</span>`;
}

// ---- Modal helpers ----
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// ---- Tab helpers ----
function switchTab(group, tabId) {
  document.querySelectorAll(`[data-tab-group="${group}"] .tab-btn`).forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabId);
  });
  document.querySelectorAll(`[data-tab-group="${group}"] .tab-content`).forEach(c => {
    c.classList.toggle('active', c.dataset.tab === tabId);
  });
}

// ---- Connection status indicator ----
function setConnStatus(connected) {
  const dot = document.querySelector('.conn-dot');
  if (!dot) return;
  dot.className = 'conn-dot ' + (connected ? 'connected' : 'disconnected');
  const label = dot.nextElementSibling;
  if (label) label.textContent = connected ? 'Live' : 'Reconnecting...';
}
