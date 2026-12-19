/**
 * Bayar tagihan: pilih kategori, cek tagihan, pilih metode (VA/QRIS/Teller), bayar.
 * Data tagihan dibatasi oleh BILLS di data.js.
 */

const billsState = {
  category: 'pln',
  picker: null,
  lastBill: null
};

function showFieldError(message, input, errorEl, field) {
  if (errorEl) errorEl.textContent = message;
  if (field) field.classList.add('has-error');
  if (input) {
    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }
}

function clearFieldError(input, errorEl, field) {
  if (errorEl) errorEl.textContent = '';
  if (field) field.classList.remove('has-error');
  if (input) input.removeAttribute('aria-invalid');
}

function skeletonResult() {
  return `
    <div class="bill-result skeleton-result" aria-hidden="true">
      <div class="skeleton-head">
        <span class="skeleton-line w-70"></span>
        <span class="skeleton-line w-30"></span>
      </div>
      <div class="skeleton-facts">
        ${Array.from({ length: 6 }, () => '<span class="skeleton-line"></span>').join('')}
      </div>
      <div class="skeleton-lines">
        <span class="skeleton-line w-90"></span>
        <span class="skeleton-line w-60"></span>
        <span class="skeleton-line w-40"></span>
      </div>
    </div>
  `;
}

function renderBillResult(bill, category, code) {
  const paid = isBillPaid(category, code);
  const total = bill.principal + bill.fine;
  const extra = bill.meter || bill.note || `No. referensi ${code}`;
  const facts = [
    ['Periode', bill.period],
    ['Tagihan pokok', fmtRupiah(bill.principal)],
    ['Denda', bill.fine > 0 ? fmtRupiah(bill.fine) : 'Tidak ada'],
    ['Jatuh tempo', formatDate(bill.due)],
    ['Catatan', extra],
    ['Total bayar', fmtRupiah(total)]
  ];

  $('#bill-result').innerHTML = `
    <article class="bill-result" aria-label="Hasil cek tagihan">
      <header class="bill-head">
        <div>
          <p class="eyebrow">Hasil cek · ${BILL_CATEGORIES[category].name}</p>
          <h2>${escapeHtml(bill.name)}</h2>
          <p class="muted">${escapeHtml(bill.address)}</p>
        </div>
        <span class="badge ${paid ? 'badge-success' : 'badge-warn'}">${paid ? 'Lunas' : 'Belum lunas'}</span>
      </header>

      <dl class="bill-facts">
        ${facts.map(([label, value], index) => `
          <div class="fact ${index === 5 ? 'fact-total' : ''}">
            <dt>${label}</dt>
            <dd>${value}</dd>
          </div>
        `).join('')}
      </dl>

      <div class="bill-body">
        ${paid ? `
          <div class="notice">
            <span class="notice-icon" aria-hidden="true">${icon('check')}</span>
            <div>
              <strong>Tagihan ini sudah lunas.</strong>
              <span>Dapatkan bukti pembayaran di halaman riwayat transaksi.</span>
            </div>
            <a class="btn btn-ghost" href="#/history">Lihat riwayat</a>
          </div>
        ` : `
          <div class="pay-section">
            <div class="pay-heading">
              <h3>Metode pembayaran</h3>
              <span class="total-pill">Total ${fmtRupiah(total)}</span>
            </div>
            <div id="bill-payment-methods"></div>
            <div class="pay-actions">
              <button type="button" class="btn btn-primary btn-lg" id="pay-now">Bayar ${fmtRupiah(total)}</button>
              <p class="pay-hint">${icon('info')} Pilih metode di atas sebelum membayar.</p>
            </div>
          </div>
        `}
      </div>
    </article>
  `;

  if (paid) return;

  const host = $('#bill-payment-methods');
  billsState.picker = createPaymentPicker({ amount: total });
  host.appendChild(billsState.picker.host);

  $('#pay-now').addEventListener('click', () => {
    const selected = billsState.picker.getSelected();
    if (!selected) {
      toast('Pilih metode pembayaran dulu.', 'error', 'Metode belum dipilih');
      return;
    }
    if (selected.method === 'qris' && billsState.picker.isExpired()) {
      toast('QRIS kedaluwarsa. Pilih metode lain, lalu pilih ulang QRIS.', 'error', 'QR kedaluwarsa');
      return;
    }

    processPayment({
      type: 'tagihan',
      description: `Tagihan ${BILL_CATEGORIES[category].name} - ${bill.name}`,
      customer: bill.name,
      amount: total,
      items: [{
        key: billKey(category, code),
        desc: `${bill.period} · ${bill.address}`,
        amount: total
      }],
      method: selected.method,
      details: selected.details,
      reference: code
    });
  });
}

function setBillsCategory(categoryId) {
  billsState.category = categoryId;
  billsState.lastBill = null;
  const category = BILL_CATEGORIES[categoryId];
  if (!category) return;

  $$('.cat-btn').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.category === categoryId));
  });

  const input = $('#bill-number');
  const label = $('#bill-label');
  const hint = $('#bill-hint');
  const error = $('#bill-error');
  const field = $('#bill-field');

  if (input) input.value = '';
  if (label) label.textContent = category.label;
  if (hint) hint.textContent = category.hint;
  if (input) input.placeholder = category.placeholder;
  clearFieldError(input, error, field);

  if (billsState.picker) {
    billsState.picker.destroy();
    billsState.picker = null;
  }
  const result = $('#bill-result');
  if (result) result.innerHTML = '';
}

function handleCekTagihan(form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const category = BILL_CATEGORIES[billsState.category];
    const input = $('#bill-number');
    const errorEl = $('#bill-error');
    const field = $('#bill-field');
    const submit = $('#bill-submit');
    const code = input.value.trim();

    clearFieldError(input, errorEl, field);

    const pattern = new RegExp(category.pattern);
    if (!pattern.test(code)) {
      const message = category.id === 'seminar'
        ? 'No. referensi minimal 6 karakter dan hanya boleh huruf, angka, tanda hubung.'
        : 'Nomor pelanggan minimal 8 digit dan hanya boleh angka.';
      showFieldError(message, input, errorEl, field);
      toast('Periksa nomor pelanggan sebelum melanjutkan.', 'error', 'Validasi gagal');
      return;
    }

    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submit.innerHTML = '<span class="spinner" aria-hidden="true"></span> Mengecek...';
    $('#bill-result').innerHTML = skeletonResult();

    // Simulasi latency API (800–1500 ms)
    await delay(1000);

    const bill = BILLS[billsState.category][code];

    if (!bill) {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      submit.innerHTML = `${icon('search')} Cek Tagihan`;
      showFieldError(
        'Data pelanggan tidak ditemukan. Cek nomor pelanggan atau no. referensi.',
        input,
        errorEl,
        field
      );
      $('#bill-result').innerHTML = '';
      toast('Data tagihan tidak ditemukan.', 'error', 'Tagihan tidak ada');
      return;
    }

    submit.disabled = false;
    submit.removeAttribute('aria-busy');
    submit.innerHTML = `${icon('search')} Cek Tagihan`;
    billsState.lastBill = { bill, category: billsState.category, code };
    renderBillResult(bill, billsState.category, code);
  });
}

function renderBills() {
  if (billsState.picker) {
    billsState.picker.destroy();
    billsState.picker = null;
  }

  const root = $('#bills-root');
  if (!root) return;

  const categoryButtons = Object.values(BILL_CATEGORIES).map((category) => `
    <button type="button" class="cat-btn" data-category="${category.id}" aria-pressed="${category.id === billsState.category}">
      <span class="cat-icon">${icon(category.icon)}</span>
      <span class="cat-body"><strong>${category.name}</strong><small>${category.short} · klik untuk cek</small></span>
    </button>
  `).join('');

  root.innerHTML = `
    <div class="page-head">
      <p class="eyebrow">Bayar tagihan</p>
      <h1>Cek tagihan rutinmu dalam hitungan detik.</h1>
      <p class="lead">Pilih kategori, masukkan nomor pelanggan atau no. referensi, lalu pilih metode pembayaran. Data bersifat simulasi.</p>
    </div>

    <section class="panel bill-panel">
      <div class="category-grid" role="group" aria-label="Kategori tagihan">
        ${categoryButtons}
      </div>

      <form id="bill-form" novalidate>
        <div class="field" id="bill-field">
          <label for="bill-number" id="bill-label">${BILL_CATEGORIES[billsState.category].label}</label>
          <input
            id="bill-number"
            class="input"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            placeholder="${BILL_CATEGORIES[billsState.category].placeholder}"
            aria-describedby="bill-hint bill-error"
          >
          <p class="hint" id="bill-hint">${BILL_CATEGORIES[billsState.category].hint}</p>
          <p class="field-error" id="bill-error" role="alert"></p>
        </div>
        <button type="submit" class="btn btn-primary btn-lg" id="bill-submit">${icon('search')} Cek Tagihan</button>
      </form>

      <div class="demo-hints">
        <strong>Coba data ini:</strong>
        <span>PLN 123456789012</span>
        <span>PDAM 987654321</span>
        <span>Internet 5551234567</span>
        <span>Seminar SEM-2026-001</span>
      </div>
    </section>

    <div id="bill-result" aria-live="polite"></div>
  `;

  $$('.cat-btn', root).forEach((button) => {
    button.addEventListener('click', () => setBillsCategory(button.dataset.category));
  });

  const form = $('#bill-form');
  const input = $('#bill-number');
  input.addEventListener('input', () => clearFieldError(input, $('#bill-error'), $('#bill-field')));
  handleCekTagihan(form);

  if (billsState.lastBill) {
    renderBillResult(billsState.lastBill.bill, billsState.lastBill.category, billsState.lastBill.code);
  }
}
