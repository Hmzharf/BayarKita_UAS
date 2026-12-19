/**
 * Utilitas bersama: DOM, format, storage, validasi, simulasi QR, toast, loader.
 */

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

const fmtRupiah = (value) => 'Rp ' + Number(value || 0).toLocaleString('id-ID');

const formatDate = (value, options = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('id-ID', options);
};

const formatDateTime = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
};

/** Pembungkus localStorage dengan fallback aman (mode privasi / kuota penuh). */
const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.warn('[BayarKita] Gagal membaca localStorage:', key, error);
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn('[BayarKita] Gagal menulis localStorage:', key, error);
      return false;
    }
  }
};

/** String hash cepat (FNV-1a) untuk pola QR deterministik. */
function hashString(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** PRNG linear-ish (mulberry32) untuk mengisi pola QR simulasi. */
function mulberry32(seed) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Merender pola QR "simulasi" (bukan QR nyata) dengan finder pattern + timing.
 * Cukup untuk konteks demo; tidak mengenkripsi data apa pun.
 */
function renderFakeQR(host, text, size = 220) {
  if (!host) return;
  const N = 25;
  const random = mulberry32(hashString(String(text)));
  const matrix = Array.from({ length: N }, () => Array(N).fill(false));

  const placeFinder = (row0, col0) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const row = row0 + r;
        const col = col0 + c;
        if (row < 0 || row >= N || col < 0 || col >= N) continue;
        const border = r === -1 || r === 7 || c === -1 || c === 7;
        const inner = r >= 1 && r <= 5 && c >= 1 && c <= 5 && !(r >= 2 && r <= 4 && c >= 2 && c <= 4);
        matrix[row][col] = border || inner;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, N - 7);
  placeFinder(N - 7, 0);

  for (let i = 8; i < N - 8; i += 1) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  for (let row = 0; row < N; row += 1) {
    for (let col = 0; col < N; col += 1) {
      const inFinder = (row < 8 && col < 8) || (row < 8 && col >= N - 8) || (row >= N - 8 && col < 8);
      if (!inFinder && row !== 6 && col !== 6) {
        matrix[row][col] = random() < 0.45;
      }
    }
  }

  let rects = '';
  for (let row = 0; row < N; row += 1) {
    for (let col = 0; col < N; col += 1) {
      if (matrix[row][col]) rects += `<rect x="${col}" y="${row}" width="1" height="1"/>`;
    }
  }

  host.innerHTML = `
    <svg class="qr-svg" viewBox="-1 -1 ${N + 2} ${N + 2}" role="img" aria-label="Kode QR simulasi transaksi">
      <rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#ffffff"/>
      <g fill="#102018" shape-rendering="crispEdges">${rects}</g>
    </svg>`;
}

const VA_PREFIX = { bca: '4012', bni: '4011', mandiri: '4010' };

/** Membuat nomor Virtual Account simulasi (16 digit, dikelompokkan). */
function generateVA(bankId = 'bca') {
  const prefix = VA_PREFIX[bankId] || '4012';
  let digits = prefix;
  for (let i = 0; i < 12; i += 1) digits += Math.floor(Math.random() * 10);
  return digits.match(/.{1,4}/g).join(' ');
}

/** Kode pembayaran teller/kasir simulasi. */
function generateTellerCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) code += chars[Math.floor(Math.random() * chars.length)];
  return `BK-${code}`;
}

/** ID transaksi unik: BK-YYYYMMDD-XXXXXX. */
function generateTxId() {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `BK-${ymd}-${suffix}`;
}

const isValidPhone = (phone) => /^(08)[0-9]{8,11}$/.test(String(phone).trim());
const isValidNim = (nim) => /^\d{8,12}$/.test(String(nim).trim());

/** Deteksi provider dari 4 digit awal nomor HP (data simulasi). */
function detectProvider(phone) {
  const digits = String(phone).trim();
  if (!isValidPhone(digits)) return null;
  const prefix = digits.slice(0, 4);
  const provider = PROVIDERS.find((item) => item.prefixes.includes(prefix));
  return provider || null;
}

/** Toast notification sukses / error / info. */
function toast(message, type = 'success', title = '') {
  const container = $('#toast-container');
  if (!container) return;

  const meta = {
    success: { icon: 'check', label: 'Sukses' },
    error: { icon: 'alert', label: 'Gagal' },
    info: { icon: 'info', label: 'Info' }
  }[type] || { icon: 'info', label: 'Info' };

  const element = document.createElement('div');
  element.className = `toast toast-${type}`;
  element.setAttribute('role', type === 'error' ? 'alert' : 'status');
  element.innerHTML = `
    <span class="toast-icon" aria-hidden="true">${icon(meta.icon)}</span>
    <span class="toast-body">
      <strong>${title || meta.label}</strong>
      <span>${escapeHtml(message)}</span>
    </span>
    <button type="button" class="toast-close" aria-label="Tutup notifikasi">${icon('x')}</button>
  `;

  const remove = () => {
    element.classList.add('is-leaving');
    window.setTimeout(() => element.remove(), 220);
  };

  element.querySelector('.toast-close').addEventListener('click', remove);
  container.appendChild(element);
  window.setTimeout(remove, 4200);
}

/** Dialog konfirmasi umum (overlay), mengembalikan Promise<boolean>. */
function confirmAction({ title = 'Konfirmasi', message = '', confirmText = 'Ya, lanjutkan', danger = true } = {}) {
  const overlay = $('#confirm-overlay');
  if (!overlay) return Promise.resolve(false);

  const okButton = $('#confirm-ok');
  const cancelButton = $('#confirm-cancel');
  $('#confirm-title').textContent = title;
  $('#confirm-message').textContent = message;
  okButton.textContent = confirmText;
  okButton.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;

  return new Promise((resolve) => {
    let closed = false;
    const previouslyFocused = document.activeElement;

    const getFocusable = () => Array.from(
      overlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el instanceof HTMLElement && !el.disabled && (el.offsetWidth || el.offsetHeight || el.getClientRects().length));

    const close = (result) => {
      if (closed) return;
      closed = true;
      overlay.hidden = true;
      document.body.classList.remove('has-confirm');
      okButton.removeEventListener('click', onOk);
      cancelButton.removeEventListener('click', onCancel);
      document.removeEventListener('keydown', onKey);
      overlay.removeEventListener('click', onOverlayClick);
      if (previouslyFocused && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus({ preventScroll: true });
      }
      resolve(result);
    };

    const onOk = () => close(true);
    const onCancel = () => close(false);
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onOverlayClick = (event) => {
      if (event.target === overlay) close(false);
    };

    okButton.addEventListener('click', onOk);
    cancelButton.addEventListener('click', onCancel);
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', onOverlayClick);

    overlay.hidden = false;
    document.body.classList.add('has-confirm');
    okButton.focus();
  });
}

/** Loader global untuk simulasi API / proses pembayaran. */
function showLoader(text = 'Memproses...') {
  const loader = $('#loader');
  if (!loader) return;
  $('#loader-text').textContent = text;
  loader.hidden = false;
  document.body.classList.add('is-loading');
}

function hideLoader() {
  const loader = $('#loader');
  if (!loader) return;
  loader.hidden = true;
  document.body.classList.remove('is-loading');
}
