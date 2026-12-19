/**
 * Beranda: ringkasan saldo, akses cepat, promo, aktivitas terakhir, dan panduan.
 */

function activityMeta(type) {
  if (type === 'tagihan') return { icon: 'bolt', className: 'activity-bill', label: 'Tagihan' };
  if (type === 'spp') return { icon: 'graduation', className: 'activity-spp', label: 'SPP' };
  if (type === 'pulsa') return { icon: 'sim', className: 'activity-pulsa', label: 'Pulsa' };
  return { icon: 'receipt', className: '', label: 'Transaksi' };
}

function activityRow(tx) {
  const meta = activityMeta(tx.type);
  const extraItems = tx.items && tx.items.length > 1 ? ` · ${tx.items.length} item` : '';
  return `
    <div class="activity-item">
      <span class="activity-icon ${meta.className}" aria-hidden="true">${icon(meta.icon)}</span>
      <div class="activity-main">
        <strong>${escapeHtml(tx.description)}</strong>
        <small>${formatDate(tx.date, { day: '2-digit', month: 'short', year: 'numeric' })} · ${escapeHtml(tx.methodLabel)}${extraItems}</small>
      </div>
      <div class="activity-amount">
        <strong>-${fmtRupiah(tx.amount)}</strong>
        <span class="badge badge-success">Berhasil</span>
      </div>
    </div>
  `;
}

function renderDashboard() {
  const root = $('#dashboard-root');
  if (!root) return;

  const recent = state.transactions.slice(0, 4);
  const lastTx = recent[0];

  root.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow"><span class="live-dot" aria-hidden="true"></span> Simulasi keuangan harian</p>
        <h1 id="dashboard-title">Bayar tagihan <span class="highlight">&amp; isi pulsa</span>, gampang sekali.</h1>
        <p class="lead">Listrik, PDAM, internet, seminar, cicilan kuliah, dan pulsa — semuanya dari satu halaman. Tanpa backend, tanpa uang sungguhan.</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="#/bills">Mulai bayar tagihan ${icon('arrow-right')}</a>
          <a class="btn btn-lg btn-outline" href="#/pulsa">Isi pulsa</a>
        </div>
        <p class="hero-note">${icon('info')} Saldo simulasi ${fmtRupiah(state.balance)} akan berkurang setelah transaksi berhasil.</p>
      </div>

      <aside class="balance-card" aria-label="Ringkasan saldo simulasi">
        <div class="balance-top">
          <span class="balance-label">Saldo simulasi</span>
          <span class="balance-chip">Live demo</span>
        </div>
        <p class="balance-amount">${fmtRupiah(state.balance)}</p>
        <div class="balance-stats">
          <div><span>Transaksi</span><strong>${state.transactions.length}</strong></div>
          <div><span>Terakhir</span><strong>${lastTx ? formatDate(lastTx.date, { day: '2-digit', month: 'short' }) : '-'}</strong></div>
        </div>
        <p class="balance-foot">${icon('wallet')} Saldo ini hanya untuk latihan UI.</p>
      </aside>
    </section>

    <section class="quick-grid" aria-label="Layanan cepat">
      <a class="quick-card" href="#/bills">
        <span class="quick-icon">${icon('bolt')}</span>
        <span class="quick-body"><strong>Bayar tagihan</strong><small>PLN, PDAM, internet, seminar</small></span>
        <span class="quick-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </a>
      <a class="quick-card" href="#/spp">
        <span class="quick-icon quick-icon-green">${icon('graduation')}</span>
        <span class="quick-body"><strong>Biaya kuliah</strong><small>Cicilan SPP &amp; UTS per semester</small></span>
        <span class="quick-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </a>
      <a class="quick-card" href="#/pulsa">
        <span class="quick-icon quick-icon-yellow">${icon('sim')}</span>
        <span class="quick-body"><strong>Isi pulsa</strong><small>6 operator + paket data</small></span>
        <span class="quick-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </a>
      <a class="quick-card" href="#/history">
        <span class="quick-icon quick-icon-coral">${icon('receipt')}</span>
        <span class="quick-body"><strong>Riwayat</strong><small>${state.transactions.length} transaksi tersimpan</small></span>
        <span class="quick-arrow" aria-hidden="true">${icon('arrow-right')}</span>
      </a>
    </section>

    <section class="promo" aria-label="Promo">
      <div>
        <p class="promo-eyebrow">Promo terbatas</p>
        <h2>Isi pulsa Rp100.000, dapat 2 GB ekstra.</h2>
        <p>Promo simulasi untuk paket data 25 GB ke atas. Berlaku untuk demo ini.</p>
      </div>
      <a class="btn btn-dark" href="#/pulsa">Lihat paket ${icon('arrow-right')}</a>
    </section>

    <div class="section-head">
      <h2>Aktivitas terbaru</h2>
      <a class="text-link" href="#/history">Lihat semua ${icon('arrow-right')}</a>
    </div>
    <div class="activity">
      ${recent.length
        ? recent.map(activityRow).join('')
        : `<div class="empty empty-compact">
            <span class="empty-icon">${icon('receipt')}</span>
            <div><strong>Belum ada transaksi</strong><p>Mulai dengan menagi tagihan atau isi pulsa pertama Anda.</p></div>
            <a class="btn btn-primary" href="#/bills">Cek tagihan</a>
          </div>`}
    </div>

    <div class="section-head">
      <h2>Cara pakai</h2>
    </div>
    <section class="steps" aria-label="Cara menggunakan BayarKita">
      <article class="step">
        <span class="step-num">01</span>
        <h3>Cek tagihan</h3>
        <p>Masukkan nomor pelanggan atau no. referensi, lalu tekan Cek Tagihan.</p>
      </article>
      <article class="step">
        <span class="step-num">02</span>
        <h3>Pilih metode</h3>
        <p>Virtual Account, QRIS, atau teller/kasir — silakan coba ketiganya.</p>
      </article>
      <article class="step">
        <span class="step-num">03</span>
        <h3>Simpan bukti</h3>
        <p>Struk otomatis muncul dan bisa dicetak. Transaksi tersimpan di riwayat.</p>
      </article>
    </section>
  `;
}
