# BayarKita

Aplikasi web simulasi **pembayaran tagihan multi-layanan** (Listrik/PLN, PDAM, Internet, Seminar/Event) dan **pengisian pulsa/paket data**. Dibangun dengan HTML5, CSS3, dan Vanilla JavaScript ES6+ sepenuhnya di sisi klien. Tidak ada backend, tidak ada API, dan tidak ada uang sungguhan — semuanya simulasi untuk latihan frontend.

**Tagline:** Bayar tagihan dan isi pulsa, gampang sekali.

---

## Tampilan

![Dashboard BayarKita di desktop](assets/screenshots/desktop-dashboard.png)

![Dashboard BayarKita di mobile](assets/screenshots/mobile-dashboard.png)

![Halaman Riwayat di mobile](assets/screenshots/mobile-history.png)

Screenshot diambil pada ukuran desktop 1440×900 dan mobile 390×844.

---

## Video tutorial

Storyboard 5 menit untuk rekaman tutorial ada di [VIDEO-TUTORIAL.md](VIDEO-TUTORIAL.md). Isinya skenario, narasi per menit, tips perekaman, dan metadata YouTube. Naskah siap baca juga tersedia sebagai [PDF](NASKAH-VIDEO-5-MENIT.pdf) (11 halaman). Rekaman dan unggahan YouTube tetap dilakukan sendiri; tambahkan link video setelah selesai.

---

## Fitur yang sudah diimplementasikan

### 1. Dashboard / Beranda
- Ringkasan saldo simulasi di header dan kartu saldo.
- Tombol akses cepat ke kategori tagihan, SPP, dan pulsa.
- Banner promo dan daftar aktivitas transaksi terbaru dari `localStorage`.
- Panduan singkat memakai aplikasi.

### 2. Bayar Tagihan
Empat kategori: **Listrik (PLN), PDAM/Air, Internet/IPTV, Seminar/Event**.
- Input nomor pelanggan / no. referensi dengan validasi:
  - PLN, PDAM, Internet: 8–12 digit angka.
  - Seminar: huruf, angka, dan tanda hubung, 6–16 karakter (mis. `SEM-2026-001`).
- Tombol **Cek Tagihan** dengan loading/skeleton 900 ms.
- Hasil berisi nama pelanggan, alamat/perioda, tagihan pokok, denda (jika ada), total, jatuh tempo, dan catatan tambahan.
- Tiga metode pembayaran yang wajib dipilih:
  - **Virtual Account**: pilih bank (BCA/Mandiri/BNI), nomor VA simulasi, dan instruksi transfer.
  - **QRIS**: QR simulasi (SVG) + countdown 5 menit; kedaluwarsa menonaktifkan pembayaran.
  - **Teller/Kasir**: kode pembayaran dan daftar 3 lokasi kantor kasir simulasi.
- Tombol **Bayar Sekarang** dengan loading state, lalu modal struk/bukti pembayaran.
- Transaksi disimpan ke `localStorage` dan saldo berkurang.
- Tombol **Cetak** pada struk memakai `window.print()` + CSS `@media print`.

### 3. Biaya Kuliah / SPP (fitur unggulan)
- Input NIM 8–12 digit angka.
- Data simulasi untuk 3 NIM, masing-masing 8 item cicilan/tagihan.
- Menampilkan nama mahasiswa, prodi, semester, total tagihan, jumlah lunas/belum lunas.
- Daftar item dengan status **Lunas/Belum Lunas**, nominal, no. tagihan, jatuh tempo, dan detail yang bisa dibuka.
- Pilih beberapa cicilan sekaligus; **total otomatis** berubah sesuai pilihan.
- Tombol **Pilih semua cicilan** (atau batal pilihan) untuk cicilan yang belum lunas.
- Cicilan yang sudah lunas tidak bisa dipilih/dibayar lagi.
- Alur pembayaran, struk, dan penyimpanan transaksi sama seperti tagihan umum.

### 4. Isi Pulsa & Paket Data
- Enam provider: Telkomsel, XL Axiata, Indosat Ooredoo, Tri (3), Smartfren, Axis.
- Deteksi provider otomatis berdasarkan prefix nomor HP.
- Validasi nomor HP: 10–13 digit dan harus diawali `08`.
- Mode **Pulsa** dengan nominal Rp10.000 / 25.000 / 50.000 / 100.000 / 200.000, atau nominal custom.
- Mode **Paket Data** dengan paket 15/25/45/99 GB.
- Pratinjau tujuan, provider, nominal/paket, dan harga sebelum bayar.
- Tiga metode pembayaran dan alur struk yang sama seperti tagihan.

### 5. Riwayat Transaksi
- Tabel transaksi tersimpan di `localStorage`: jenis, deskripsi, nominal, metode, tanggal, dan nomor referensi.
- Filter: Semua, Tagihan, SPP, Pulsa.
- Ringkasan jumlah transaksi dan total belanja.
- **Lihat struk** untuk transaksi lama (mode read-only, tanpa tombol bayar).
- **Hapus semua riwayat** dengan dialog konfirmasi (batal/ubah ok).
- Tombol hapus dinonaktifkan ketika riwayat kosong.
- Tabel berubah menjadi kartu di layar kecil.
- Ringkasan pengeluaran per jenis (Tagihan/SPP/Pulsa) dengan batang proporsional dan legenda; ringkasan memakai seluruh transaksi, tidak ikut filter.

### Fitur tambahan
- **Dark/Light mode** toggle yang disimpan di `localStorage`.
- Responsif mobile-first: grid, flexbox, media query, dan tabel kartu di layar kecil.
- Aksesibilitas: HTML semantik, label, `aria-*`, fokus keyboard, skip link, dan status loading/error.
- Toast notification sukses/error/info.
- Validasi real-time di input dan saat submit.
- Tidak ada dependency build; tidak ada framework eksternal.

---

## Data simulasi

Saldo awal aplikasi: **Rp 10.000.000**.

### Tagihan
| Kategori | Kode | Nama | Jumlah |
|---|---|---|---|
| PLN | 123456789012 | Budi Santoso | Rp 342.000 |
| PLN | 123456789013 | Siti Nurhaliza | Rp 223.500 (termasuk denda Rp 5.000) |
| PLN | 123456789014 | Agus Pratama | Rp 486.000 |
| PLN | 123456789015 | Dewayanti Lestari | Rp 275.000 |
| PLN | 123456789016 | Fajar Nugroho | Rp 401.000 (termasuk denda Rp 10.000) |
| PDAM | 987654321 | Rina Wijaya | Rp 86.000 |
| PDAM | 987654322 | Hendra Kusuma | Rp 126.000 (termasuk denda Rp 2.000) |
| PDAM | 987654323 | Citra Dewi | Rp 67.500 |
| Internet | 5551234567 | Andi Pratama | Rp 350.000 |
| Internet | 5551234568 | Lestari Putri | Rp 299.000 |
| Internet | 5551234569 | Dimas Syahputra | Rp 444.000 (termasuk denda Rp 15.000) |
| Seminar | SEM-2026-001 | Tim Fisika ITB | Rp 150.000 |
| Seminar | SEM2026002 | Event Startup Nusantara | Rp 250.000 |
| Seminar | EVT-778899 | Komunitas Code Indonesia | Rp 104.000 (termasuk denda Rp 5.000) |

### SPP / Biaya Kuliah
| NIM | Nama | Prodi | Jumlah item | Rincian |
|---|---|---|---|---|
| 202310001234 | Nadia Farahputri | Teknik Informatika | 8 | 1 item lunas (UTS), sisanya belum lunas; total data Rp 6.950.000 |
| 202210009876 | Rafif Pratama | Manajemen Informatika | 8 | Semua belum lunas; total data Rp 9.250.000 |
| 202410005555 | Aulia Safira | Teknik Elektro | 8 | 2 item lunas, sisanya belum lunas; total data Rp 8.250.000 |

Nomor tagihan diawali `986248962486...` dan bisa dilihat pada detail item.

### Pulsa
Provider dan prefix yang dideteksi otomatis:
- Telkomsel: 0811–0813, 0821–0822
- XL Axiata: 0815–0818, 0856–0858
- Indosat Ooredoo: 0819–0820, 0855
- Tri (3): 0814, 0859–0860
- Smartfren: 0882–0889
- Axis: 0831–0833, 0851–0854

Nominal pulsa: Rp10.000, Rp25.000, Rp50.000, Rp100.000, Rp200.000, atau custom.
Paket data: 15 GB Rp25.000, 25 GB Rp39.000, 45 GB Rp59.000, 99 GB Rp99.000.

---

## Cara menjalankan

Tidak ada instalasi, build, atau dependency.

1. Buka `index.html` langsung di browser (double-click), atau
2. Jalankan server statis lokal dari folder proyek:

```bash
cd /path/to/bayarkita
python3 -m http.server 8765
```

Lalu buka `http://localhost:8765/`.

Aplikasi memakai script klasik (`defer`, bukan ES module), sehingga bisa dibuka langsung dari `file://`. Font Google memuat dari internet; jika offline, browser memakai font fallback.

---

## Alur singkat

1. Buka **Beranda**, pilih kategori atau navigasi **Tagihan / SPP / Pulsa**.
2. Masukkan kode (nomor pelanggan, NIM, atau nomor HP), lalu tekan **Cek/Lihat**.
3. Periksa hasil dan pilih metode pembayaran (VA, QRIS, atau Teller).
4. Tekan **Bayar Sekarang**. Muncul loading, lalu modal struk.
5. Selesai: saldo berkurang, transaksi masuk **Riwayat**, dan status tagihan/cicilan berubah menjadi lunas.
6. Di **Riwayat**, bisa melihat struk lama, mencetak, memfilter, atau menghapus semua riwayat.

### Contoh demo cepat
- **PLN:** Tagihan → `123456789012` → Cek Tagihan → QRIS → Bayar Sekarang.
- **SPP:** SPP → `202310001234` → Lihat Tagihan Semester → pilih 2 cicilan → VA → Bayar.
- **Pulsa:** Pulsa → `081234567890` → Rp25.000 → QRIS → Bayar.
- **Riwayat:** filter SPP/Pulsa, lalu lihat atau hapus semua transaksi.

---

## Struktur proyek

```
bayarkita/
├── index.html
├── README.md
├── NASKAH-VIDEO-5-MENIT.pdf
├── VIDEO-TUTORIAL.md
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   ├── app.js          # state, router, tema, saldo
    │   ├── data.js         # data tagihan, SPP, provider, paket, bank
    │   ├── utils.js        # util, toast, konfirmasi, proses pembayaran
    │   ├── components.js   # pilih metode pembayaran, QR, struk
    │   └── views/
    │       ├── dashboard.js
    │       ├── bills.js
    │       ├── spp.js
    │       ├── pulsa.js
    │       └── history.js
    └── screenshots/
        ├── desktop-dashboard.png
        ├── mobile-dashboard.png
        └── mobile-history.png
```

---

## Catatan teknis

- **State:** objek `state` di `app.js`; saldo dan transaksi disimpan di `localStorage` dengan key `bayarkita.balance` dan `bayarkita.transactions`.
- **Simulasi API:** semua proses memakai `setTimeout` (cek tagihan ±900 ms, bayar ±1.400 ms) agar terasa seperti request nyata.
- **QRIS:** QR adalah SVG hasil render sederhana, bukan QR yang bisa di-scan. Countdown 5 menit dan kedaluwarsa sudah diimplementasikan.
- **Virtual Account:** nomor VA dan kode pembayaran adalah simulasi; tidak ada koneksi bank.
- **Validasi:** PLN/PDAM/Internet 8–12 digit angka; Seminar 6–16 karakter alfanumerik + tanda hubung; NIM 8–12 digit angka; nomor HP 10–13 digit diawali 08; metode pembayaran wajib.
- **Edge case:** NIM tidak terdaftar, cicilan sudah lunas, saldo tidak cukup, klik bayar tanpa metode, nomor HP tidak valid, dan hapus riwayat semuanya ditangani dengan pesan error/toast.
- **Cetak:** tombol Cetak pada struk memanggil `window.print()`; CSS `@media print` menyembunyikan navigasi dan tombol.
- **Aksesibilitas:** `label` untuk input, `aria-live` untuk hasil/toast, `aria-pressed`/status, dialog dengan fokus, dan naviga keyboard.
- **Tidak ada data pribadi nyata** dan tidak ada pembayaran nyata.

---

## Uji manual yang sudah dilakukan

- [x] Cek dan bayar PLN, PDAM, Internet, dan Seminar dengan ketiga metode.
- [x] Validasi nomor terlalu pendek/terlalu panjang, seminar alphanumeric, dan NIM tidak terdaftar.
- [x] SPP: 8 item, status lunas, checkbox tidak aktif untuk lunas, pilih banyak, total otomatis, bayar, dan status berubah setelah struk ditutup.
- [x] Pulsa: deteksi provider, mode pulsa/paket, nominal custom, validasi nomor HP, dan pembayaran.
- [x] Riwayat: filter, detail struk read-only, hapus semua dengan konfirmasi, dan kosongkan dengan aman.
- [x] Ringkasan pengeluaran: 3 segmen dengan total 100%, filter tidak mengubah ringkasan, hapus semua menghilangkannya, mobile 390 tanpa overflow.
- [x] Saldo tidak cukup menolak pembayaran; klik bayar tanpa metode menampilkan peringatan.
- [x] QRIS countdown berjalan; kedaluwarsa dicek saat tombol bayar ditekan.
- [x] Dark mode persisten; tampilan desktop 1440 px dan mobile 390 px tanpa horizontal overflow.
- [x] Buka langsung `file://` tanpa server: tampilan berubah per halaman dan `localStorage` berjalan (alamat URL tidak diubah untuk menghindari pembatasan browser).
- [x] Data storage rusak/invalid ditangani dengan aman; entri transaksi tidak valid dibuang.
- [x] Tombol Cetak memanggil `window.print()` pada struk (diuji dengan stub).
- [x] Fokus dialog konfirmasi terkunci (Tab/Shift+Tab) dan kembali ke tombol setelah ditutup.

---

## Keterbatasan & pengembangan lanjutan

- Semua data/statistik hanya simulasi; tidak ada integrasi bank, operator, atau kampus.
- QRIS tidak bisa di-scan karena sengaja dibuat SVG simulasi.
- Data hanya untuk beberapa nomor/NIM; untuk produksi, perlu backend dan autentikasi.
- Storyboard video tutorial 5 menit ada di [VIDEO-TUTORIAL.md](VIDEO-TUTORIAL.md), dan naskah siap baca sebagai [PDF](NASKAH-VIDEO-5-MENIT.pdf); rekaman dan unggahan YouTube perlu dilakukan, lalu tambahkan link video di sini.
- Untuk deployment statis (GitHub Pages/Netlify), letakkan folder ini di root repositori dan publikasikan; tidak perlu server backend.

---

## Selengkapnya

Proyek ini dibuat sebagai latihan frontend: fokus pada UI/UX, state client-side, validasi form, alur pembayaran, dan dokumentasi. Jika ingin dimodifikasi, ubah data di `assets/js/data.js`, ganti tema di `assets/css/styles.css`, dan logika di `assets/js/`.