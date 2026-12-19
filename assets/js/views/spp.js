/**
 * Biaya kuliah / SPP: input NIM, daftar cicilan, pemilihan multiple, total otomatis.
 * Data diambil dari SPP_DATA (data.js); status lunas juga dapat berasal dari transaksi.
 */

const sppState = {
  data: null,
  selected: new Set(),
  picker: null,
  lastNim: null
};

function isRowPaid(data, item) {
  return item.status === 'lunas' || isSppItemPaid(data.nim, item.tagihanCode);
}

function skeletonSpp() {
  return `
    <div class="spp-result skeleton-result" aria-hidden="true">
      <div class="skeleton-head">
        <span class="skeleton-line w-50"></span>
        <span class="skeleton-line w-80"></span>
      </div>
      <div class="skeleton-lines">
        ${Array.from({ length: 5 }, () => '<span class="skeleton-line"></span>').join('')}
      </div>
    </div>
  `;
}

function installmentCard(data, item, index) {
  const paid = isRowPaid(data, item);
  return `
    <article class="installment ${paid ? 'is-paid' : ''}">
      <label class="check">
        <input type="checkbox" data-inst-no="${item.no}" ${paid ? 'disabled' : ''} ${sppState.selected.has(item.no) ? 'checked' : ''}>
        <span class="check-box" aria-hidden="true">${icon('check')}</span>
        <span class="sr-only">Pilih ${escapeHtml(item.desc)}</span>
      </label>

      <div class="inst-main">
        <div class="inst-top">
          <span class="inst-no">Item ${String(index + 1).padStart(2, '0')}</span>
          <span class="badge ${paid ? 'badge-success' : 'badge-warn'}">${paid ? 'Lunas' : 'Belum lunas'}</span>
        </div>
        <h4>${escapeHtml(item.desc)}</h4>
        <p class="inst-meta">No tagihan ${item.tagihanCode} · jatuh tempo ${formatDate(item.jatuh)}</p>
        <button type="button" class="detail-toggle" aria-expanded="false" aria-controls="inst-detail-${item.no}">
          Detail tagihan ${icon('chevron-down')}
        </button>
        <div class="inst-detail" id="inst-detail-${item.no}" hidden>
          <div class="struk-row"><span>No tagihan</span><span>${item.tagihanCode}</span></div>
          <div class="struk-row"><span>Semester</span><span>${data.semester} (${data.kodeSemester})</span></div>
          <div class="struk-row"><span>Jatuh tempo</span><span>${formatDate(item.jatuh)}</span></div>
          <div class="struk-row"><span>Status</span><span>${paid ? 'Lunas' : 'Belum lunas'}</span></div>
        </div>
      </div>

      <div class="inst-amount">
        <strong>${fmtRupiah(item.amount)}</strong>
        <small>${paid ? 'Lunas' : 'Belum lunas'}</small>
      </div>
    </article>
  `;
}

function updateSppSummary() {
  if (!sppState.data) return;

  const payable = sppState.data.installments.filter((item) => {
    return !isRowPaid(sppState.data, item) && sppState.selected.has(item.no);
  });
  const total = payable.reduce((sum, item) => sum + item.amount, 0);

  const totalEl = $('#spp-total');
  const payEl = $('#spp-pay');
  const hintEl = $('#spp-hint');

  if (totalEl) totalEl.textContent = fmtRupiah(total);
  if (payEl) payEl.textContent = `Bayar ${fmtRupiah(total)}`;
  if (hintEl) {
    hintEl.textContent = payable.length
      ? `${payable.length} cicilan terpilih · tagihan lunas tidak dihitung.`
      : 'Pilih minimal satu cicilan yang belum lunas.';
  }
}

function renderSppResult(data) {
  const totalAll = data.installments.reduce((sum, item) => sum + item.amount, 0);
  const lunasCount = data.installments.filter((item) => isRowPaid(data, item)).length;
  const unpaidCount = data.installments.length - lunasCount;

  $('#spp-result').innerHTML = `
    <article class="spp-result" aria-label="Tagihan semester mahasiswa">
      <header class="spp-head">
        <div>
          <p class="eyebrow">Biaya kuliah · Semester ${data.kodeSemester}</p>
          <h2>${escapeHtml(data.student)}</h2>
          <p class="muted">${escapeHtml(data.prodi)} · NIM ${data.nim} · ${escapeHtml(data.semester)}</p>
        </div>
        <div class="spp-stats">
          <div><span>Total tagihan</span><strong>${fmtRupiah(totalAll)}</strong></div>
          <div><span>Lunas</span><strong>${lunasCount}</strong></div>
          <div><span>Belum lunas</span><strong>${unpaidCount}</strong></div>
        </div>
      </header>

      <div class="spp-layout">
        <div class="installment-list" id="installment-list">
          ${data.installments.map((item, index) => installmentCard(data, item, index)).join('')}
        </div>

        <aside class="checkout-card spp-checkout" aria-label="Ringkasan pembayaran SPP">
          <h3>Ringkasan pembayaran</h3>
          <div class="checkout-total"><span>Total terpilih</span><strong id="spp-total">Rp 0</strong></div>
          <p class="checkout-hint" id="spp-hint">Pilih minimal satu cicilan yang belum lunas.</p>
          <div id="spp-payment-methods"></div>
          <button type="button" class="btn btn-primary btn-lg btn-block" id="spp-pay">Bayar Rp 0</button>
          <button type="button" class="btn btn-ghost btn-block" id="spp-select-all">Pilih semua cicilan</button>
          <p class="checkout-note">${icon('info')} Tagihan lunas tidak bisa dibayar lagi.</p>
        </aside>
      </div>
    </article>
  `;

  sppState.picker = createPaymentPicker({ amount: 0 });
  $('#spp-payment-methods').appendChild(sppState.picker.host);
  updateSppSummary();

  const list = $('#installment-list');

  list.addEventListener('change', (event) => {
    const checkbox = event.target.closest('input[type="checkbox"][data-inst-no]');
    if (!checkbox) return;
    const no = Number(checkbox.dataset.instNo);
    if (checkbox.checked) sppState.selected.add(no);
    else sppState.selected.delete(no);
    updateSppSummary();
  });

  list.addEventListener('click', (event) => {
    const toggle = event.target.closest('.detail-toggle');
    if (!toggle) return;
    const detail = document.getElementById(toggle.getAttribute('aria-controls'));
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
    if (detail) detail.hidden = isOpen;
  });

  $('#spp-select-all').addEventListener('click', () => {
    const unpaid = data.installments.filter((item) => !isRowPaid(data, item));
    const allSelected = unpaid.length > 0 && unpaid.every((item) => sppState.selected.has(item.no));
    if (allSelected) {
      unpaid.forEach((item) => sppState.selected.delete(item.no));
    } else {
      unpaid.forEach((item) => sppState.selected.add(item.no));
    }
    $$('input[type="checkbox"][data-inst-no]', list).forEach((checkbox) => {
      checkbox.checked = sppState.selected.has(Number(checkbox.dataset.instNo));
    });
    updateSppSummary();
  });

  $('#spp-pay').addEventListener('click', () => {
    const payable = data.installments.filter((item) => {
      return !isRowPaid(data, item) && sppState.selected.has(item.no);
    });

    if (payable.length === 0) {
      toast('Pilih minimal satu cicilan yang belum lunas.', 'error', 'Belum ada tagihan terpilih');
      return;
    }

    const selected = sppState.picker.getSelected();
    if (!selected) {
      toast('Pilih metode pembayaran dulu.', 'error', 'Metode belum dipilih');
      return;
    }
    if (selected.method === 'qris' && sppState.picker.isExpired()) {
      toast('QRIS kedaluwarsa. Pilih metode lain, lalu pilih ulang QRIS.', 'error', 'QR kedaluwarsa');
      return;
    }

    processPayment({
      type: 'spp',
      description: `Cicilan Biaya Kuliah - ${data.student}`,
      customer: data.student,
      amount: payable.reduce((sum, item) => sum + item.amount, 0),
      items: payable.map((item) => ({
        key: sppItemKey(data.nim, item.tagihanCode),
        desc: `${item.desc} · No tagihan ${item.tagihanCode}`,
        amount: item.amount
      })),
      method: selected.method,
      details: selected.details,
      reference: data.nim
    });
  });
}

function handleSppForm(form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const input = $('#spp-nim');
    const errorEl = $('#spp-error');
    const field = $('#spp-field');
    const submit = $('#spp-submit');
    const nim = input.value.trim();

    clearFieldError(input, errorEl, field);

    if (!isValidNim(nim)) {
      showFieldError('NIM harus 8–12 digit angka.', input, errorEl, field);
      toast('Periksa NIM sebelum melanjutkan.', 'error', 'Validasi gagal');
      return;
    }

    const data = SPP_DATA[nim];
    if (!data) {
      showFieldError('NIM tidak terdaftar. Coba 202310001234, 202210009876, atau 202410005555.', input, errorEl, field);
      toast('NIM tidak ditemukan di data simulasi.', 'error', 'NIM tidak ada');
      return;
    }

    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submit.innerHTML = '<span class="spinner" aria-hidden="true"></span> Memuat tagihan...';
    $('#spp-result').innerHTML = skeletonSpp();

    // Simulasi latensi pembacaan data
    await delay(900);

    submit.disabled = false;
    submit.removeAttribute('aria-busy');
    submit.innerHTML = `${icon('graduation')} Lihat Tagihan Semester`;

    sppState.data = data;
    sppState.selected = new Set();
    sppState.lastNim = nim;
    renderSppResult(data);
  });
}

function renderSpp() {
  if (sppState.picker) {
    sppState.picker.destroy();
    sppState.picker = null;
  }

  const root = $('#spp-root');
  if (!root) return;

  root.innerHTML = `
    <div class="page-head">
      <p class="eyebrow">Biaya kuliah / SPP</p>
      <h1>Cek cicilan kuliahmu per semester.</h1>
      <p class="lead">Masukkan NIM untuk melihat daftar tagihan, pilih beberapa cicilan, lalu bayar sekaligus. Fitur unggulan BayarKita.</p>
    </div>

    <section class="panel spp-form-panel">
      <form id="spp-form" novalidate>
        <div class="field" id="spp-field">
          <label for="spp-nim">Nomor Induk Mahasiswa (NIM)</label>
          <input
            id="spp-nim"
            class="input"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Contoh: 202310001234"
            aria-describedby="spp-hint spp-error"
          >
          <p class="hint" id="spp-hint">NIM 8–12 digit angka. Coba 202310001234.</p>
          <p class="field-error" id="spp-error" role="alert"></p>
        </div>
        <button type="submit" class="btn btn-primary btn-lg" id="spp-submit">${icon('graduation')} Lihat Tagihan Semester</button>
      </form>
      <div class="demo-hints">
        <strong>Coba NIM ini:</strong>
        <span>202310001234</span>
        <span>202210009876</span>
        <span>202410005555</span>
      </div>
    </section>

    <div id="spp-result" aria-live="polite"></div>
  `;

  const form = $('#spp-form');
  const input = $('#spp-nim');
  input.addEventListener('input', () => clearFieldError(input, $('#spp-error'), $('#spp-field')));
  handleSppForm(form);

  if (sppState.lastNim && sppState.data) {
    renderSppResult(sppState.data);
  }
}
