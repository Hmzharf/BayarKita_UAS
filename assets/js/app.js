/**
 * App shell: state, localStorage persistence, router, theme, header balance.
 * Semua view dirender SPA di sini; navigasi memakai hash (#/dashboard, dll).
 */

const state = {
  balance: (() => {
    const stored = Number(Store.get('bayarkita.balance', 10000000));
    return Number.isFinite(stored) && stored >= 0 ? stored : 10000000;
  })(),
  transactions: Store.get('bayarkita.transactions', [])
};

if (!Array.isArray(state.transactions)) state.transactions = [];

// Langsung menangani data storage rusak: buang entri yang bukan transaksi valid.
state.transactions = state.transactions
  .filter((tx) => tx && typeof tx === 'object' && Number.isFinite(Number(tx.amount)))
  .map((tx) => ({ ...tx, amount: Number(tx.amount) }));

function saveTransactions() {
  Store.set('bayarkita.transactions', state.transactions);
}

function saveBalance() {
  Store.set('bayarkita.balance', state.balance);
}

function updateHeaderBalance() {
  const el = $('#header-balance');
  if (el) el.textContent = fmtRupiah(state.balance);
}

const viewRenderers = {
  dashboard: { root: '#dashboard-root', render: renderDashboard },
  bills: { root: '#bills-root', render: renderBills },
  spp: { root: '#spp-root', render: renderSpp },
  pulsa: { root: '#pulsa-root', render: renderPulsa },
  history: { root: '#history-root', render: renderHistory }
};

const viewTitles = {
  dashboard: 'Beranda',
  bills: 'Bayar Tagihan',
  spp: 'Biaya Kuliah',
  pulsa: 'Isi Pulsa',
  history: 'Riwayat Transaksi'
};

function readHash() {
  const name = location.hash.replace(/^#\/?/, '');
  return viewRenderers[name] ? name : 'dashboard';
}

function activateView(name) {
  const activeName = viewRenderers[name] ? name : 'dashboard';

  document.querySelectorAll('.view').forEach((view) => {
    view.classList.toggle('is-active', view.dataset.view === activeName);
  });

  document.querySelectorAll('[data-nav]').forEach((link) => {
    const isActive = link.dataset.nav === activeName;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const renderer = viewRenderers[activeName];
  renderer.root.innerHTML = '';
  renderer.render();
  document.title = `${viewTitles[activeName]} — BayarKita`;
  window.scrollTo(0, 0);
}

function navigate(name) {
  if (!viewRenderers[name]) name = 'dashboard';
  if (location.hash === `#/${name}`) {
    activateView(name);
    return;
  }

  const canUseHistory = location.protocol === 'http:' || location.protocol === 'https:';
  if (canUseHistory) {
    history.pushState(null, '', `#/${name}`);
  }
  // file://: biarkan URL apa adanya; view tetap diaktifkan di memori.
  activateView(name);
}

function refreshActiveView() {
  const active = document.querySelector('.view.is-active');
  const renderer = active ? viewRenderers[active.dataset.view] : null;
  if (renderer) renderer.render();
}

function applyTheme(theme) {
  const nextTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = nextTheme;
  Store.set('bayarkita.theme', nextTheme);

  const toggle = $('#theme-toggle');
  if (toggle) {
    const isDark = nextTheme === 'dark';
    toggle.setAttribute('aria-label', isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap');
    toggle.title = isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap';
  }
}

function init() {
  updateHeaderBalance();

  const storedTheme = Store.get('bayarkita.theme', null);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(storedTheme || (prefersDark ? 'dark' : 'light'));

  const toggle = $('#theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#/"]');
    if (!link) return;
    event.preventDefault();
    navigate(link.getAttribute('href').slice(2));
  });

  window.addEventListener('popstate', () => activateView(readHash()));
  window.addEventListener('hashchange', () => activateView(readHash()));

  // Jangan memaksa hash di file://; readHash() sudah fallback ke dashboard.
  if (!location.hash && (location.protocol === 'http:' || location.protocol === 'https:')) {
    history.replaceState(null, '', '#/dashboard');
  }
  activateView(readHash());
}

init();
