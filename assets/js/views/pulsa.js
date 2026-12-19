/**
 * Isi pulsa & paket data: provider, nomor tujuan, nominal/paket, preview, pembayaran.
 */

const pulsaState = {
  provider: 'telkomsel',
  phone: '',
  mode: 'pulsa',
  nominal: 50000,
  customOpen: false,
  packageId: null,
  picker: null
};

function getProvider() {
  return PROVIDERS.find((provider) => provider.id === pulsaState.provider) || PROVIDERS[0];
}

function getPackage() {
  return PACKAGES.find((item) => item.id === pulsaState.packageId) || PACKAGES[0];
}

function pulsaTotal() {
  return pulsaState.mode === 'paket' ? getPackage().price : pulsaState.nominal;
}

function setProvider(providerId, { auto = false } = {}) {
  pulsaState.provider = providerId;
  $$('.provider-card').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.provider === providerId));
  });

  const hint = $('#pulsa-detection');
  if (hint) {
    hint.textContent = auto
      ? `Dikenali otomatis dari prefix nomor: ${getProvider().name}.`
      : 'Provider dipilih manual.';
  }
  updatePulsaPreview();
}

function setMode(mode) {
  pulsaState.mode = mode;
  $$('[data-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });

  const pulsaOptions = $('#pulsa-pulsa-options');
  const paketOptions = $('#pulsa-paket-options');
  if (pulsaOptions) pulsaOptions.hidden = mode !== 'pulsa';
  if (paketOptions) paketOptions.hidden = mode !== 'paket';

  if (mode === 'paket' && !pulsaState.packageId) {
    pulsaState.packageId = PACKAGES[0].id;
  }
  if (mode === 'pulsa') {
    pulsaState.packageId = null;
    syncNominalUI();
  }

  $$('.package-card').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.package === pulsaState.packageId));
  });

  updatePulsaPreview();
}

function selectNominal(amount) {
  pulsaState.nominal = Number(amount);
  syncNominalUI();
  updatePulsaPreview();
}

function syncNominalUI() {
  const isPreset = PULSA_NOMINS.includes(pulsaState.nominal);
  $$('.nominal-chip[data-amount]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.amount) === pulsaState.nominal));
  });

  const customWrap = $('#custom-nominal-wrap');
  const customButton = $('#custom-nominal-btn');
  const customInput = $('#custom-nominal');
  const customError = $('#custom-nominal-error');

  if (isPreset) {
    if (customWrap) customWrap.hidden = true;
    if (customButton) customButton.setAttribute('aria-pressed', 'false');
    if (customInput) customInput.value = '';
    if (customError) customError.textContent = '';
    pulsaState.customOpen = false;
  } else {
    if (customWrap) customWrap.hidden = false;
    if (customButton) customButton.setAttribute('aria-pressed', 'true');
    if (customInput) customInput.value = String(pulsaState.nominal);
    if (customError) customError.textContent = '';
    pulsaState.customOpen = true;
  }
}

function selectPackage(packageId) {
  pulsaState.packageId = packageId;
  pulsaState.mode = 'paket';
  $$('[data-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === 'paket'));
  });
  $$('.package-card').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.package === packageId));
  });
  const pulsaOptions = $('#pulsa-pulsa-options');
  const paketOptions = $('#pulsa-paket-options');
  if (pulsaOptions) pulsaOptions.hidden = true;
  if (paketOptions) paketOptions.hidden = false;
  updatePulsaPreview();
}

function updatePulsaPreview() {
  const provider = getProvider();
  const package = pulsaState.mode === 'paket' ? getPackage() : null;

  const phoneEl = $('#preview-phone');
  const providerEl = $('#preview-provider');
  const typeEl = $('#preview-type');
  const amountEl = $('#preview-amount');
  const totalEl = $('#preview-total');

  if (phoneEl) phoneEl.textContent = pulsaState.phone || 'Lengkapi nomor';
  if (providerEl) providerEl.textContent = provider.name;
  if (typeEl) typeEl.textContent = pulsaState.mode === 'paket' ? `Paket ${package.name}` : 'Pulsa';
  if (amountEl) {
    amountEl.textContent = pulsaState.mode === 'paket'
      ? `${package.name} · ${fmtRupiah(package.price)}`
      : fmtRupiah(pulsaState.nominal);
  }
  if (totalEl) totalEl.textContent = fmtRupiah(pulsaTotal());
}

function handlePulsaForm() {
  const form = $('#pulsa-form');
  if (!form) return;

  $$('.provider-card').forEach((button) => {
    button.addEventListener('click', () => setProvider(button.dataset.provider));
  });

  $$('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => setMode(button.dataset.mode));
  });

  $$('.nominal-chip[data-amount]').forEach((button) => {
    button.addEventListener('click', () => selectNominal(Number(button.dataset.amount)));
  });

  $$('.package-card').forEach((button) => {
    button.addEventListener('click', () => selectPackage(button.dataset.package));
  });

  $('#custom-nominal-btn').addEventListener('click', () => {
    const wrap = $('#custom-nominal-wrap');
    const button = $('#custom-nominal-btn');
    pulsaState.customOpen = !pulsaState.customOpen;
    if (wrap) wrap.hidden = !pulsaState.customOpen;
    if (button) button.setAttribute('aria-pressed', String(pulsaState.customOpen));
    if (pulsaState.customOpen) {
      const input = $('#custom-nominal');
      if (input) input.focus();
    }
  });

  const customInput = $('#custom-nominal');
  if (customInput) {
    customInput.addEventListener('input', () => {
      const value = Number(customInput.value);
      const errorEl = $('#custom-nominal-error');
      if (!customInput.value) {
        if (errorEl) errorEl.textContent = '';
        return;
      }
      if (!Number.isFinite(value) || value < 5000 || value > 500000) {
        if (errorEl) errorEl.textContent = 'Nominal harus antara Rp5.000 dan Rp500.000.';
        return;
      }
      if (errorEl) errorEl.textContent = '';
      pulsaState.nominal = value;
      pulsaState.customOpen = true;
      const customButton = $('#custom-nominal-btn');
      if (customButton) customButton.setAttribute('aria-pressed', 'true');
      $$('.nominal-chip').forEach((button) => {
        button.setAttribute('aria-pressed', 'false');
      });
      updatePulsaPreview();
    });
  }

  const phone = $('#pulsa-phone');
  const phoneField = $('#pulsa-phone-field');
  const phoneError = $('#pulsa-phone-error');
  const detection = $('#pulsa-detection');

  const validatePhone = ({ showError = false } = {}) => {
    const value = phone.value.trim();
    pulsaState.phone = value;

    if (value && !isValidPhone(value) && (showError || value.length >= 10 || value.length > 13)) {
      phoneField.classList.add('has-error');
      phoneError.textContent = 'Nomor HP harus 10–13 digit dan diawali 08.';
      phone.setAttribute('aria-invalid', 'true');
      return false;
    }

    phoneField.classList.remove('has-error');
    phoneError.textContent = '';
    phone.removeAttribute('aria-invalid');
    return true;
  };

  phone.addEventListener('input', () => {
    validatePhone();
    const detected = detectProvider(phone.value);
    if (detected) {
      setProvider(detected.id, { auto: true });
    } else if (phone.value.trim()) {
      if (detection) detection.textContent = 'Prefix tidak dikenali — provider dipilih manual.';
    }
    updatePulsaPreview();
  });

  phone.addEventListener('blur', () => {
    validatePhone({ showError: true });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const valid = validatePhone({ showError: true });
    if (!valid) {
      toast('Periksa nomor HP tujuan sebelum melanjutkan.', 'error', 'Validasi gagal');
      phone.focus();
      return;
    }
    if (pulsaState.mode === 'paket' && !pulsaState.packageId) {
      toast('Pilih paket data dulu.', 'error', 'Paket belum dipilih');
      return;
    }

    const selected = pulsaState.picker ? pulsaState.picker.getSelected() : null;
    if (!selected) {
      toast('Pilih metode pembayaran dulu.', 'error', 'Metode belum dipilih');
      return;
    }
    if (selected.method === 'qris' && pulsaState.picker.isExpired()) {
      toast('QRIS kedaluwarsa. Pilih metode lain, lalu pilih ulang QRIS.', 'error', 'QR kedaluwarsa');
      return;
    }

    const provider = getProvider();
    const package = pulsaState.mode === 'paket' ? getPackage() : null;
    const amount = pulsaState.mode === 'paket' ? package.price : pulsaState.nominal;
    const itemDesc = pulsaState.mode === 'paket'
      ? `${package.name} (${package.data}) - ${provider.name}`
      : `${fmtRupiah(pulsaState.nominal)} pulsa - ${provider.name}`;

    processPayment({
      type: 'pulsa',
      description: `Isi ${pulsaState.mode === 'paket' ? 'paket data' : 'pulsa'} ${provider.name} - ${phone.value.trim()}`,
      customer: phone.value.trim(),
      amount,
      items: [{
        key: `pulsa:${phone.value.trim()}:${Date.now()}`,
        desc: itemDesc,
        amount
      }],
      method: selected.method,
      details: selected.details,
      reference: phone.value.trim()
    });
  });

  const payButton = $('#pulsa-pay');
  if (payButton) payButton.addEventListener('click', () => form.requestSubmit());
}

function renderPulsa() {
  if (pulsaState.picker) {
    pulsaState.picker.destroy();
    pulsaState.picker = null;
  }

  const root = $('#pulsa-root');
  if (!root) return;

  const providerCards = PROVIDERS.map((provider) => `
    <button type="button" class="provider-card" data-provider="${provider.id}" aria-pressed="${provider.id === pulsaState.provider}">
      <span class="provider-logo" style="--provider-color:${provider.color}; --provider-bg:${provider.bg}">${provider.initials}</span>
      <span class="provider-body"><strong>${provider.name}</strong><small>${provider.prefixLabel}</small></span>
    </button>
  `).join('');

  const packageCards = PACKAGES.map((item) => `
    <button type="button" class="package-card" data-package="${item.id}" aria-pressed="false">
      <strong>${item.name}</strong>
      <small>${item.data}</small>
      <span>${fmtRupiah(item.price)}</span>
    </button>
  `).join('');

  root.innerHTML = `
    <div class="page-head">
      <p class="eyebrow">Isi pulsa &amp; paket data</p>
      <h1>Isi pulsa dan paket data favoritmu.</h1>
      <p class="lead">Pilih operator, masukkan nomor tujuan, lalu pilih nominal pulsa atau paket data. Tujuan dan harga bersifat simulasi.</p>
    </div>

    <div class="pulsa-layout">
      <section class="panel pulsa-form-panel">
        <div class="panel-head">
          <p class="eyebrow">Provider &amp; nomor tujuan</p>
          <h2>Siap dipakai</h2>
        </div>

        <div class="provider-grid" role="group" aria-label="Provider operator">
          ${providerCards}
        </div>
        <p class="hint" id="pulsa-detection">Provider dipilih manual.</p>

        <form id="pulsa-form" novalidate>
          <div class="field" id="pulsa-phone-field">
            <label for="pulsa-phone">Nomor HP tujuan</label>
            <input
              id="pulsa-phone"
              class="input"
              type="tel"
              inputmode="numeric"
              autocomplete="off"
              placeholder="08xxxxxxxxxx"
              aria-describedby="pulsa-phone-hint pulsa-phone-error"
            >
            <p class="hint" id="pulsa-phone-hint">10–13 digit, diawali 08. Provider terdeteksi otomatis dari prefix.</p>
            <p class="field-error" id="pulsa-phone-error" role="alert"></p>
          </div>

          <fieldset class="field">
            <legend>Isi apa?</legend>
            <div class="segmented" role="group" aria-label="Jenis isi pulsa">
              <button type="button" data-mode="pulsa" aria-pressed="true">Pulsa</button>
              <button type="button" data-mode="paket" aria-pressed="false">Paket data</button>
            </div>
          </fieldset>

          <div id="pulsa-pulsa-options">
            <fieldset class="field">
              <legend>Nominal pulsa</legend>
              <div class="nominal-chips">
                ${PULSA_NOMINS.map((amount) => `
                  <button type="button" class="nominal-chip" data-amount="${amount}" aria-pressed="${amount === pulsaState.nominal}">${fmtRupiah(amount)}</button>
                `).join('')}
                <button type="button" class="nominal-chip nominal-custom" id="custom-nominal-btn" aria-pressed="false">Lainnya</button>
              </div>
              <div class="custom-nominal" id="custom-nominal-wrap" hidden>
                <label for="custom-nominal">Nominal lain (Rp)</label>
                <input id="custom-nominal" class="input" type="number" min="5000" max="500000" step="1000" placeholder="25000">
                <p class="hint">Minimal Rp5.000, maksimal Rp500.000.</p>
                <p class="field-error" id="custom-nominal-error" role="alert"></p>
              </div>
            </fieldset>
          </div>

          <div id="pulsa-paket-options" hidden>
            <fieldset class="field">
              <legend>Pilih paket data</legend>
              <div class="package-grid">${packageCards}</div>
            </fieldset>
          </div>
        </form>
      </section>

      <aside class="checkout-card pulsa-checkout" aria-label="Ringkasan pembayaran pulsa">
        <h3>Ringkasan transaksi</h3>
        <dl class="preview-list">
          <div><dt>Tujuan</dt><dd id="preview-phone">Lengkapi nomor</dd></div>
          <div><dt>Provider</dt><dd id="preview-provider">Telkomsel</dd></div>
          <div><dt>Jenis</dt><dd id="preview-type">Pulsa</dd></div>
          <div><dt>Nominal / paket</dt><dd id="preview-amount">Rp 50.000</dd></div>
          <div class="preview-total"><dt>Total bayar</dt><dd id="preview-total">Rp 50.000</dd></div>
        </dl>
        <div id="pulsa-payment-methods"></div>
        <button type="button" class="btn btn-primary btn-lg btn-block" id="pulsa-pay">Bayar Rp 50.000</button>
        <p class="checkout-note">${icon('info')} Nomor dan provider bersifat simulasi.</p>
      </aside>
    </div>
  `;

  pulsaState.picker = createPaymentPicker({ amount: pulsaTotal() });
  $('#pulsa-payment-methods').appendChild(pulsaState.picker.host);

  handlePulsaForm();
  updatePulsaPreview();
}
