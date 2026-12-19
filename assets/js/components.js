/**
 * Komponen UI bersama: ikon, pemilih metode pembayaran, alur bayar, dan struk.
 */

function icon(name, className = '') {
  return `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

const METHOD_LABELS = {
  va: 'Virtual Account',
  qris: 'QRIS',
  teller: 'Teller / Kasir'
};

function methodDetailText(method, details = {}) {
  if (method === 'va') return `${details.bankName || 'Bank'} · VA ${details.va || '-'}`;
  if (method === 'qris') return `QRIS · referensi ${details.qrisRef || '-'}`;
  if (method === 'teller') return `Teller · kode ${details.code || '-'}`;
  return '-';
}

function typeLabel(type) {
  if (type === 'tagihan') return 'Pembayaran tagihan';
  if (type === 'spp') return 'Cicilan biaya kuliah';
  if (type === 'pulsa') return 'Isi pulsa / paket data';
  return 'Transaksi';
}

/** Kunci unik untuk menandai tagihan/spp yang sudah dibayar (berbasis transaksi). */
function billKey(category, code) {
  return `bill:${category}:${code}`;
}

function isBillPaid(category, code) {
  const key = billKey(category, code);
  return state.transactions.some((tx) =>
    tx.type === 'tagihan' && (tx.items || []).some((item) => item.key === key)
  );
}

function sppItemKey(nim, tagihanCode) {
  return `spp:${nim}:${tagihanCode}`;
}

function isSppItemPaid(nim, tagihanCode) {
  const key = sppItemKey(nim, tagihanCode);
  return state.transactions.some((tx) =>
    tx.type === 'spp' && (tx.items || []).some((item) => item.key === key)
  );
}

/**
 * Pemilih metode pembayaran (VA / QRIS / Teller) yang dipakai di tagihan, SPP, dan pulsa.
 * Mengembalikan objek dengan host, getSelected(), isExpired(), dan destroy().
 */
function createPaymentPicker({ amount }) {
  const host = document.createElement('div');
  host.className = 'payment-picker';

  let currentAmount = Number(amount) || 0;

  let method = null;
  let bank = BANKS[0];
  let vaNumber = generateVA(bank.id);
  const tellerCode = generateTellerCode();
  const qrisRef = `QRIS-${generateTellerCode().replace('BK-', '')}`;
  let qrisExpired = false;
  let secondsLeft = 300;
  let timer = null;

  host.innerHTML = `
    <div class="method-grid" role="radiogroup" aria-label="Metode pembayaran">
      <button type="button" class="method-card" data-method="va" role="radio" aria-checked="false">
        <span class="method-icon">${icon('bank')}</span>
        <span class="method-body"><strong>Virtual Account</strong><small>Transfer ke VA bank</small></span>
        <span class="method-check" aria-hidden="true">${icon('check')}</span>
      </button>
      <button type="button" class="method-card" data-method="qris" role="radio" aria-checked="false">
        <span class="method-icon">${icon('qr')}</span>
        <span class="method-body"><strong>QRIS</strong><small>Scan di kasir / e-wallet</small></span>
        <span class="method-check" aria-hidden="true">${icon('check')}</span>
      </button>
      <button type="button" class="method-card" data-method="teller" role="radio" aria-checked="false">
        <span class="method-icon">${icon('cash')}</span>
        <span class="method-body"><strong>Teller / Kasir</strong><small>Bayar di kantor pelayanan</small></span>
        <span class="method-check" aria-hidden="true">${icon('check')}</span>
      </button>
    </div>

    <div class="method-panel" data-panel="va" hidden>
      <div class="field field-compact">
        <label for="va-bank">Bank tujuan</label>
        <div class="select-wrap">
          <select id="va-bank" class="select">
            ${BANKS.map((item) => `<option value="${item.id}" ${item.id === bank.id ? 'selected' : ''}>${item.name}</option>`).join('')}
          </select>
          ${icon('chevron-down')}
        </div>
      </div>
      <div class="va-box">
        <span class="va-label">Nomor Virtual Account</span>
        <strong class="va-number">${vaNumber}</strong>
      </div>
      <ol class="mini-steps">
        <li>Buka aplikasi banking bank terpilih.</li>
        <li>Pilih <em>Transfer / Bayar Tagihan</em>, lalu masukkan nomor VA di atas.</li>
        <li>Isi jumlah <strong>${fmtRupiah(currentAmount)}</strong> dan simpan kode referensi.</li>
      </ol>
    </div>

    <div class="method-panel" data-panel="qris" hidden>
      <div class="qr-layout">
        <div class="qr-frame"><div class="qr-holder"></div></div>
        <div class="qr-side">
          <p class="qr-caption">Tunjukkan QR ini di kasir atau scan aplikasi e-wallet.</p>
          <div class="timer-box">
            <span class="timer" data-qr-timer>05:00</span>
            <small>QRIS berlaku 5 menit</small>
          </div>
          <p class="qr-ref">Referensi: <code>${qrisRef}</code></p>
        </div>
      </div>
    </div>

    <div class="method-panel" data-panel="teller" hidden>
      <div class="teller-code-box">
        <span class="va-label">Kode pembayaran</span>
        <strong class="teller-code">${tellerCode}</strong>
      </div>
      <p class="panel-note">Datang ke salah satu lokasi kasir di bawah dan tunjukkan kode ini.</p>
      <ul class="location-list">
        ${TELLER_LOCATIONS.map((location) => `
          <li>
            <span class="location-icon">${icon('pin')}</span>
            <span><strong>${location.name}</strong><small>${location.address}</small></span>
          </li>
        `).join('')}
      </ul>
    </div>
  `;

  const cards = $$('.method-card', host);
  const panels = $$('.method-panel', host);

  function updateTimer() {
    const timerEl = host.querySelector('[data-qr-timer]');
    if (!timerEl) return;
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secs = String(secondsLeft % 60).padStart(2, '0');
    timerEl.textContent = `${mins}:${secs}`;
  }

  function stopTimer() {
    if (timer) window.clearInterval(timer);
    timer = null;
  }

  function startTimer() {
    stopTimer();
    qrisExpired = false;
    secondsLeft = 300;
    const caption = host.querySelector('.qr-caption');
    if (caption) caption.textContent = 'Tunjukkan QR ini di kasir atau scan aplikasi e-wallet.';
    updateTimer();
    const timerEl = host.querySelector('[data-qr-timer]');
    if (timerEl) timerEl.classList.remove('expired');

    timer = window.setInterval(() => {
      secondsLeft -= 1;
      updateTimer();
      if (secondsLeft <= 0) {
        stopTimer();
        qrisExpired = true;
        updateTimer();
        const timerEl = host.querySelector('[data-qr-timer]');
        if (timerEl) timerEl.classList.add('expired');
        const caption = host.querySelector('.qr-caption');
        if (caption) caption.textContent = 'QRIS kedaluwarsa. Pilih metode lain, lalu pilih ulang QRIS.';
      }
    }, 1000);
  }

  function renderQr() {
    const holder = host.querySelector('.qr-holder');
    if (!holder) return;
    holder.innerHTML = '';
    renderFakeQR(holder, `${qrisRef}-${currentAmount}-${Date.now()}`, 220);
  }

  function selectMethod(nextMethod) {
    method = nextMethod;

    cards.forEach((card) => {
      const active = card.dataset.method === nextMethod;
      card.setAttribute('aria-checked', String(active));
      card.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== nextMethod;
    });

    if (nextMethod === 'qris') {
      startTimer();
      renderQr();
    } else {
      stopTimer();
    }
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => selectMethod(card.dataset.method));
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      const index = cards.indexOf(card);
      const nextIndex = event.key === 'ArrowDown'
        ? (index + 1) % cards.length
        : (index - 1 + cards.length) % cards.length;
      const nextCard = cards[nextIndex];
      nextCard.focus();
      selectMethod(nextCard.dataset.method);
    });
  });

  const bankSelect = $('#va-bank', host);
  if (bankSelect) {
    bankSelect.addEventListener('change', () => {
      bank = BANKS.find((item) => item.id === bankSelect.value) || BANKS[0];
      vaNumber = generateVA(bank.id);
      const vaEl = host.querySelector('.va-number');
      if (vaEl) vaEl.textContent = vaNumber;
    });
  }

  // Aksesibilitas: satu kartu metode hanya bisa difokus bila terpilih.
  cards.forEach((card) => { card.tabIndex = -1; });
  cards[0].tabIndex = 0;

  return {
    host,
    getSelected() {
      if (!method) return null;
      if (method === 'va') {
        return { method, details: { bankId: bank.id, bankName: bank.name, va: vaNumber } };
      }
      if (method === 'qris') {
        return { method, details: { qrisRef, expired: qrisExpired } };
      }
      return { method, details: { code: tellerCode } };
    },
    isExpired() {
      return qrisExpired;
    },
    setAmount(next) {
      currentAmount = Number(next) || 0;
      const strong = host.querySelector('.mini-steps strong');
      if (strong) strong.textContent = fmtRupiah(currentAmount);
    },
    destroy() {
      stopTimer();
    }
  };
}

/** Merender struk/bukti pembayaran ke dalam dialog. */
function renderStrung(tx, { readOnly = false } = {}) {
  const content = $('#struk-content');
  if (!content) return;

  const itemRows = tx.items && tx.items.length
    ? tx.items.map((item) => `
        <div class="struk-item">
          <span>${escapeHtml(item.desc)}</span>
          <strong>${fmtRupiah(item.amount)}</strong>
        </div>
      `).join('')
    : `<div class="struk-item"><span>${escapeHtml(tx.description)}</span><strong>${fmtRupiah(tx.amount)}</strong></div>`;

  content.innerHTML = `
    <div class="struk">
      <div class="struk-head">
        <div class="struk-brand">
          <span class="struk-mark" aria-hidden="true">${icon('receipt')}</span>
          <div><strong>BayarKita</strong><small>bukti pembayaran simulasi</small></div>
        </div>
        <div class="struk-meta">
          <span>BUKTI PEMBAYARAN</span>
          <strong>${escapeHtml(tx.id)}</strong>
        </div>
      </div>

      <div class="struk-status">
        <span class="struk-check" aria-hidden="true">${icon('check')}</span>
        <div>
          <strong>Pembayaran berhasil</strong>
          <small>${formatDateTime(tx.date)}</small>
        </div>
      </div>

      <div class="struk-section">
        <div class="struk-row"><span>Jenis</span><span>${escapeHtml(typeLabel(tx.type))}</span></div>
        <div class="struk-row"><span>Deskripsi</span><span>${escapeHtml(tx.description)}</span></div>
        <div class="struk-row"><span>Nama / tujuan</span><span>${escapeHtml(tx.customer)}</span></div>
      </div>

      <div class="struk-section">
        <div class="struk-items-head"><span>Rincian</span><span>Jumlah</span></div>
        ${itemRows}
        <div class="struk-total"><span>Total bayar</span><strong>${fmtRupiah(tx.amount)}</strong></div>
      </div>

      <div class="struk-section">
        <div class="struk-row"><span>Metode</span><span>${escapeHtml(tx.methodLabel)}</span></div>
        <div class="struk-row"><span>Detail</span><span>${escapeHtml(methodDetailText(tx.method, tx.methodDetails))}</span></div>
        <div class="struk-row"><span>Referensi</span><span>${escapeHtml(tx.reference || tx.id)}</span></div>
      </div>

      <div class="struk-footer">
        <p>Terima kasih telah menggunakan BayarKita.</p>
        <small>Ini adalah bukti simulasi. Tidak ada uang sungguhan yang ditransfer.</small>
      </div>

      <div class="dialog-actions no-print">
        <button type="button" class="btn btn-ghost" data-struk-action="close">${readOnly ? 'Tutup' : 'Selesai'}</button>
        ${readOnly ? '' : '<button type="button" class="btn btn-lime" data-struk-action="history">Lihat riwayat</button>'}
        <button type="button" class="btn btn-primary" data-struk-action="print">${icon('printer')} Cetak struk</button>
      </div>
    </div>
  `;
}

function closeStrung() {
  const dialog = $('#struk-dialog');
  if (!dialog) return;
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}

function bindStrungActions() {
  $$('[data-struk-action]', $('#struk-content')).forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.strukAction;
      if (action === 'print') window.print();
      if (action === 'history') {
        closeStrung();
        navigate('history');
      }
      if (action === 'close') closeStrung();
    });
  });
}

/** Menampilkan struk dan membuka dialog. */
function openStrung(tx, { readOnly = false } = {}) {
  renderStrung(tx, { readOnly });
  bindStrungActions();
  const dialog = $('#struk-dialog');
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

/**
 * Alur pembayaran terpusat: cek saldo → simulasi proses → simpan transaksi
 * → kurangi saldo → tampilkan struk → perbarui view aktif.
 */
async function processPayment(payload) {
  const {
    type,
    description,
    customer,
    amount,
    items,
    method,
    details = {},
    reference
  } = payload;

  if (!(Number(state.balance) >= Number(amount))) {
    toast('Saldo simulasi tidak mencukupi untuk transaksi ini.', 'error', 'Saldo tidak cukup');
    return;
  }

  showLoader('Memproses pembayaran...');
  await delay(1400);
  hideLoader();

  const tx = {
    id: generateTxId(),
    date: new Date().toISOString(),
    type,
    description,
    customer,
    amount: Number(amount),
    method,
    methodLabel: METHOD_LABELS[method] || method,
    methodDetails: details,
    items: items || [],
    reference: reference || generateTellerCode(),
    status: 'success'
  };

  state.transactions.unshift(tx);
  saveTransactions();
  state.balance = Number(state.balance) - tx.amount;
  saveBalance();
  updateHeaderBalance();

  openStrung(tx);
  refreshActiveView();
  toast('Pembayaran berhasil. Simpan struknya sebagai bukti.', 'success');
}
