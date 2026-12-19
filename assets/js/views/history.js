/**
 * Riwayat transaksi: filter, tabel (mobile: card), detail struk, hapus semua.
 * Data berasal dari state.transactions yang disimpan di localStorage.
 */

let historyFilter = 'semua';

const historyTypeMeta = {
  tagihan: { label: 'Tagihan' },
  spp: { label: 'SPP' },
  pulsa: { label: 'Pulsa' }
};

function txMethodShort(tx) {
  if (tx.method === 'va') return `VA ${tx.methodDetails?.bankName || 'Bank'}`;
  if (tx.method === 'qris') return 'QRIS';
  if (tx.method === 'teller') return 'Teller';
  return tx.methodLabel || '-';
}

function transactionRow(tx) {
  const type = historyTypeMeta[tx.type]?.label || 'Transaksi';
  return `
    <tr>
      <td data-label="Tanggal">
        <strong>${formatDate(tx.date, { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
        <small>${formatDateTime(tx.date)}</small>
      </td>
      <td data-label="Jenis"><span class="badge badge-info">${type}</span></td>
      <td data-label="Deskripsi">
        <strong>${escapeHtml(tx.description)}</strong>
        <small>${escapeHtml(tx.customer)} · ${escapeHtml(tx.reference || tx.id)}</small>
      </td>
      <td data-label="Metode">${escapeHtml(txMethodShort(tx))}</td>
      <td data-label="Jumlah" class="table-amount">${fmtRupiah(tx.amount)}</td>
      <td data-label="Status"><span class="badge badge-success">Berhasil</span></td>
      <td data-label="Aksi">
        <button type="button" class="btn btn-ghost btn-sm" data-view-struk="${escapeHtml(tx.id)}">Lihat struk</button>
      </td>
    </tr>
  `;
}

function renderHistoryList() {
  const container = $('#history-list');
  if (!container) return;

  const filtered = state.transactions.filter((tx) => {
    if (historyFilter === 'semua') return true;
    return tx.type === historyFilter;
  });

  if (state.transactions.length === 0) {
    container.innerHTML = `
      <div class="empty">
        <span class="empty-icon" aria-hidden="true">${icon('receipt')}</span>
        <h3>Belum ada transaksi</h3>
        <p>Transaksi yang Anda bayar akan muncul di sini dan tersimpan di localStorage browser ini.</p>
        <a class="btn btn-primary" href="#/bills">Mulai bayar tagihan ${icon('arrow-right')}</a>
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty empty-compact">
        <span class="empty-icon" aria-hidden="true">${icon('search')}</span>
        <div><strong>Tidak ada transaksi untuk filter ini</strong><p>Coba pilih filter "Semua" untuk melihat seluruh riwayat.</p></div>
        <button type="button" class="btn btn-ghost" id="reset-filter">Reset filter</button>
      </div>
    `;
    const reset = $('#reset-filter');
    if (reset) reset.addEventListener('click', () => {
      historyFilter = 'semua';
      renderHistoryList();
      renderHistoryFilters();
    });
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table class="data-table">
        <caption class="sr-only">Daftar riwayat transaksi BayarKita</caption>
        <thead>
          <tr>
            <th scope="col">Tanggal</th>
            <th scope="col">Jenis</th>
            <th scope="col">Deskripsi</th>
            <th scope="col">Metode</th>
            <th scope="col">Jumlah</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(transactionRow).join('')}
        </tbody>
      </table>
    </div>
  `;

  $$('[data-view-struk]', container).forEach((button) => {
    button.addEventListener('click', () => {
      const tx = state.transactions.find((item) => item.id === button.dataset.viewStruk);
      if (tx) openStrung(tx, { readOnly: true });
    });
  });
}

function renderHistoryFilters() {
  $$('.filter-chip').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === historyFilter));
  });
}

function spendingSummaryMarkup() {
  const totals = { tagihan: 0, spp: 0, pulsa: 0 };
  const counts = { tagihan: 0, spp: 0, pulsa: 0 };

  state.transactions.forEach((tx) => {
    if (!Object.prototype.hasOwnProperty.call(totals, tx.type)) return;
    const amount = Number(tx.amount) || 0;
    totals[tx.type] += amount;
    counts[tx.type] += 1;
  });

  const entries = Object.keys(totals)
    .filter((type) => totals[type] > 0)
    .map((type) => ({
      type,
      label: historyTypeMeta[type].label,
      amount: totals[type],
      count: counts[type]
    }));

  if (entries.length === 0) return '';

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const aria = entries.map((entry) => `${entry.label} ${fmtRupiah(entry.amount)}`).join(', ');

  return `
    <div class="spending-summary">
      <div class="spending-head">
        <h2>Ringkasan pengeluaran</h2>
        <span class="muted">Semua transaksi · ${state.transactions.length} tx · ${fmtRupiah(total)}</span>
      </div>
      <div class="spending-bar" role="img" aria-label="Pengeluaran per jenis: ${aria}">
        ${entries.map((entry) => `<span class="spending-segment seg-${entry.type}" style="width:${(entry.amount / total) * 100}%"></span>`).join('')}
      </div>
      <ul class="spending-legend">
        ${entries.map((entry) => `
          <li>
            <span class="spending-dot dot-${entry.type}" aria-hidden="true"></span>
            <span class="spending-label">${entry.label}</span>
            <strong>${fmtRupiah(entry.amount)}</strong>
            <span class="muted">${entry.count} tx</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `;
}

function renderHistory() {
  const root = $('#history-root');
  if (!root) return;

  const totalAmount = state.transactions.reduce((sum, tx) => sum + tx.amount, 0);

  root.innerHTML = `
    <div class="page-head page-head-row">
      <div>
        <p class="eyebrow">Riwayat transaksi</p>
        <h1>Catatan pembayaranmu.</h1>
        <p class="lead">Transaksi tersimpan di localStorage browser ini. Hapus semua untuk memulai ulang.</p>
      </div>
      <div class="history-summary" aria-label="Ringkasan riwayat">
        <div><span>Transaksi</span><strong>${state.transactions.length}</strong></div>
        <div><span>Total belanja</span><strong>${fmtRupiah(totalAmount)}</strong></div>
      </div>
    </div>

    <section class="panel history-panel">
      ${spendingSummaryMarkup()}
      <div class="history-toolbar">
        <div class="filters" role="group" aria-label="Filter transaksi">
          <button type="button" class="filter-chip" data-filter="semua" aria-pressed="true">Semua</button>
          <button type="button" class="filter-chip" data-filter="tagihan" aria-pressed="false">Tagihan</button>
          <button type="button" class="filter-chip" data-filter="spp" aria-pressed="false">SPP</button>
          <button type="button" class="filter-chip" data-filter="pulsa" aria-pressed="false">Pulsa</button>
        </div>
        <button type="button" class="btn btn-danger btn-sm" id="clear-history" ${state.transactions.length ? '' : 'disabled'}>
          ${icon('trash')} Hapus semua
        </button>
      </div>

      <div id="history-list"></div>
    </section>
  `;

  renderHistoryList();
  renderHistoryFilters();

  $$('.filter-chip').forEach((button) => {
    button.addEventListener('click', () => {
      historyFilter = button.dataset.filter;
      renderHistoryFilters();
      renderHistoryList();
    });
  });

  $('#clear-history').addEventListener('click', async () => {
    if (state.transactions.length === 0) return;

    const confirmed = await confirmAction({
      title: 'Hapus semua transaksi?',
      message: 'Semua riwayat akan dihapus dari browser ini. Saldo simulasi tidak berubah. Tindakan ini tidak bisa dikembalikan.',
      confirmText: 'Ya, hapus semua'
    });

    if (!confirmed) return;

    state.transactions = [];
    saveTransactions();
    renderHistory();
    toast('Semua transaksi dihapus. Riwayat kosong.', 'info');
  });
}
