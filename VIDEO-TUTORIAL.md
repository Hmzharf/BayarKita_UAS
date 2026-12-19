# Video Tutorial BayarKita (maksimal 5 menit)

Script/storyboard untuk merekam tutorial penggunaan aplikasi. Rekaman dan unggahan YouTube tetap dilakukan oleh pemilik proyek. Semua yang ditunjukkan adalah simulasi; tidak ada uang sungguhan.

## Persiapan sebelum rekam

- Buka `index.html` langsung, atau jalankan `python3 -m http.server 8765` di folder proyek lalu buka `http://localhost:8765/`.
- Opsional: kosongkan `localStorage` agar saldo awal Rp10.000.000 dan riwayat kosong. Kalau ada data lama, hapus lewat Riwayat → Hapus semua.
- Siapkan dua ukuran layar: desktop 1440 px dan mobile 390 px (Chrome DevTools → Device toolbar).
- Siapkan data demo berikut:
  - PLN: `123456789012` (Budi Santoso, Rp342.000)
  - SPP: `202310001234` (Nadia Farahputri; 1 dari 8 item sudah lunas)
  - Pulsa: `081234567890` (Telkomsel)
- Jangan tampilkan data pribadi nyata.

## Storyboard 5 menit

| Waktu | Layar / aksi | Narasi singkat | Catatan |
|---|---|---|---|
| 0:00–0:20 | Buka dashboard. | "Hai, ini BayarKita. Aplikasi simulasi bayar tagihan listrik, PDAM, internet, seminar, SPP, dan isi pulsa. Tidak ada uang sungguhan." | Tampilkan saldo dan logo. |
| 0:20–0:45 | Scroll dashboard, klik satu quick action, lalu toggle dark mode dan kembali. | "Di beranda ada saldo, akses cepat, promo, dan aktivitas. Tema gelap/terang bisa diubah." | Tunjukkan transisi tema. |
| 0:45–1:40 | Tagihan → Listrik (PLN) → `123456789012` → Cek Tagihan (tunjukkan skeleton) → hasil → pilih QRIS → tunjukkan QR dan countdown 05:00 → Bayar Sekarang → loading → struk → (opsional Cetak) → Selesai → tunjukkan badge Lunas. | "Kita cek tagihan, pilih QRIS, ada countdown lima menit. Setelah bayar, muncul struk dan saldo berkurang. Status berubah lunas." | Tunjukkan loading dan validasi bila kode salah. |
| 1:40–2:50 | SPP → `202310001234` → Lihat Tagihan Semester → tunjukkan 8 item, 1 lunas, checkbox lunas terkunci → pilih 2 cicilan → total otomatis → pilih VA + bank → Bayar → struk → tutup → tunjukkan status berubah dan total Rp0. | "SPP adalah fitur unggulan. Bisa pilih beberapa cicilan sekaligus, total otomatis, dan tagihan lunas tidak bisa dibayar lagi." | Tampilkan tombol "Pilih semua cicilan" dan harga. |
| 2:50–3:40 | Pulsa → `081234567890` → provider Telkomsel otomatis → Rp25.000 → QRIS → Bayar → struk. Opsional: pilih Paket 25 GB, lalu nominal custom 75.000, kembali ke pulsa. | "Nomor HP otomatis mengenali provider. Pilih nominal pulsa atau paket data, lalu pratinjau sebelum bayar." | Tunjukkan deteksi provider dan mode paket. |
| 3:40–4:20 | Riwayat → tunjukkan ringkasan pengeluaran dan batang proporsional → filter SPP → filter Pulsa → filter Semua → Lihat struk (read-only) → Hapus semua → Batal (tidak berubah) → Hapus semua → Ya, hapus semua (kosong). | "Riwayat bisa difilter, struk lama bisa dilihat, dan hapus semua meminta konfirmasi. Ringkasan pengeluaran memakai semua transaksi." | Tunjukkan dialog konfirmasi dan state kosong. |
| 4:20–4:45 | Buka DevTools, pilih perangkat 390 px, tampilkan dashboard/tagihan, toggle dark mode. | "Aplikasi responsif: navigasi bawah, kartu, dan tabel berubah di mobile." | Tunjukkan tidak ada horizontal scroll. |
| 4:45–5:00 | Tampilkan README/struktur folder (opsional). | "Semua data simulasi di localStorage. Kode dan dokumentasi ada di repo. Terima kasih." | Tambahan jika waktu masih ada. |

## Tips rekaman

- Rekam per bagian dengan OBS/telepon, 1080p, 30 fps, mikrofon bersih. Potong bagian yang tidak perlu.
- Tunjukannya: angka berubah, status lunas, total otomatis, dan dialog konfirmasi. Jangan terburu-buru.
- Jika muncul error, jangan direkam panjang; hentikan, perbaiki, ulangi bagian tersebut.
- Tambahkan subtitle/narasi agar mudah ditonton tanpa suara.
- Bila menunjukkan struk, tekan tombol Cetak hanya jika ingin memasukkan ke video; jangan pindahkan file cetak ke repo.

## Metadata YouTube

- Judul: `Cara Pakai BayarKita — Bayar Tagihan & Isi Pulsa (Simulasi Frontend)`
- Deskripsi: singkat tentang fitur, data demo, catatan simulasi, dan link repo/README.
- Tags: frontend, javascript, pemrograman web, simulasi, bayar tagihan, pulsa.
- Thumbnail: tampilan dashboard + teks "Bayar Tagihan & Pulsa".
- Setel visibility sesuai keperluan (unlisted/public).

## Catatan

- File ini berisi script/storyboard, bukan video. Rekaman dan upload perlu dilakukan sendiri.
- Setelah video ada, tambahkan link-nya di README bagian "Keterbatasan" atau di sini.