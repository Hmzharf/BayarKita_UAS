/**
 * BayarKita — data simulasi statis.
 * Semua data di sini dipakai sebagai "basis data" aplikasi (client-side).
 * Cukup ubah angka/nama di bawah untuk menguji alur aplikasi.
 */

const BILL_CATEGORIES = {
  pln: {
    id: 'pln',
    name: 'Listrik (PLN)',
    short: 'PLN',
    icon: 'bolt',
    label: 'Nomor pelanggan Listrik',
    placeholder: 'Contoh: 123456789012',
    hint: 'Nomor pelanggan 8–12 digit angka. Coba 123456789012.',
    pattern: '^[0-9]{8,12}$'
  },
  pdam: {
    id: 'pdam',
    name: 'PDAM / Air',
    short: 'PDAM',
    icon: 'building',
    label: 'Nomor pelanggan PDAM',
    placeholder: 'Contoh: 987654321',
    hint: 'Nomor pelanggan 8–12 digit angka. Coba 987654321.',
    pattern: '^[0-9]{8,12}$'
  },
  internet: {
    id: 'internet',
    name: 'Internet / IPTV',
    short: 'Internet',
    icon: 'wifi',
    label: 'Nomor pelanggan Internet',
    placeholder: 'Contoh: 5551234567',
    hint: 'Nomor pelanggan 8–12 digit angka. Coba 5551234567.',
    pattern: '^[0-9]{8,12}$'
  },
  seminar: {
    id: 'seminar',
    name: 'Seminar / Event',
    short: 'Seminar',
    icon: 'users',
    label: 'No. referensi Seminar / Event',
    placeholder: 'Contoh: SEM-2026-001',
    hint: 'Boleh huruf, angka, dan tanda hubung (6–16 karakter). Coba SEM-2026-001.',
    pattern: '^[A-Za-z0-9][A-Za-z0-9-]{5,15}$'
  }
};

/**
 * Data tagihan per kategori.
 * Setiap kunci adalah nomor pelanggan / no. referensi (huruf kecil untuk pencarian).
 * field: principal = tagihan pokok, fine = denda, due = jatuh tempo.
 */
const BILLS = {
  pln: {
    '123456789012': {
      name: 'Budi Santoso',
      address: 'Perumahan Griya Asri No. 12, Bandung',
      period: 'Oktober 2026',
      principal: 342000,
      fine: 0,
      due: '2026-12-25',
      meter: '45.210 kWh'
    },
    '123456789013': {
      name: 'Siti Nurhaliza',
      address: 'Jl. Merdeka 9, Sukabumi',
      period: 'November 2026',
      principal: 218500,
      fine: 5000,
      due: '2026-12-20',
      meter: '38.940 kWh'
    },
    '123456789014': {
      name: 'Agus Pratama',
      address: 'Kawasan Industri Cikarang, Bekasi',
      period: 'September 2026',
      principal: 486000,
      fine: 0,
      due: '2026-12-10',
      meter: '52.110 kWh'
    },
    '123456789015': {
      name: 'Dewayanti Lestari',
      address: 'Perumahan Bumi Serpong, Tangerang',
      period: 'November 2026',
      principal: 275000,
      fine: 0,
      due: '2026-12-28',
      meter: '41.300 kWh'
    },
    '123456789016': {
      name: 'Fajar Nugroho',
      address: 'Jl. Ahmad Yani 3, Semarang',
      period: 'Oktober 2026',
      principal: 391000,
      fine: 10000,
      due: '2026-12-15',
      meter: '47.820 kWh'
    }
  },
  pdam: {
    '987654321': {
      name: 'Rina Wijaya',
      address: 'Gang Sadar 4, Bandung',
      period: 'November 2026',
      principal: 86000,
      fine: 0,
      due: '2026-12-22'
    },
    '987654322': {
      name: 'Hendra Kusuma',
      address: 'Jl. Sudirman 17, Semarang',
      period: 'Oktober 2026',
      principal: 124000,
      fine: 2000,
      due: '2026-12-18'
    },
    '987654323': {
      name: 'Citra Dewi',
      address: 'Perumahan Melati 2, Malang',
      period: 'November 2026',
      principal: 67500,
      fine: 0,
      due: '2026-12-30'
    }
  },
  internet: {
    '5551234567': {
      name: 'Andi Pratama',
      address: 'Jl. Melati 8, Yogyakarta',
      period: 'November 2026',
      principal: 350000,
      fine: 0,
      due: '2026-12-24',
      note: 'Paket 100 Mbps / 30 hari'
    },
    '5551234568': {
      name: 'Lestari Putri',
      address: 'Jl. Merdeka 22, Surabaya',
      period: 'Oktober 2026',
      principal: 299000,
      fine: 0,
      due: '2026-12-12',
      note: 'Paket 50 Mbps / 30 hari'
    },
    '5551234569': {
      name: 'Dimas Syahputra',
      address: 'Perumahan Angkasa 1, Bekasi',
      period: 'November 2026',
      principal: 429000,
      fine: 15000,
      due: '2026-12-26',
      note: 'Paket 200 Mbps / 30 hari'
    }
  },
  seminar: {
    'SEM-2026-001': {
      name: 'Tim Fisika ITB',
      address: 'Seminar "Ilmu Kuantum", Jakarta',
      period: '18 Desember 2026',
      principal: 150000,
      fine: 0,
      due: '2026-12-18'
    },
    'SEM2026002': {
      name: 'Event Startup Nusantara',
      address: 'Konferensi "Digital Economy 2026", Bandung',
      period: '5 Januari 2027',
      principal: 250000,
      fine: 0,
      due: '2026-12-31'
    },
    'EVT-778899': {
      name: 'Komunitas Code Indonesia',
      address: 'Workshop "Frontend Modern", Surabaya',
      period: '12 Desember 2026',
      principal: 99000,
      fine: 5000,
      due: '2026-12-19'
    }
  }
};

/** Utilitas pembangun data cicilan agar kode tagihan unik dan rapi. */
function makeInstallments(baseCode, rows) {
  return rows.map((row, index) => ({
    no: index + 1,
    tagihanCode: String(baseCode + index),
    jatuh: row.jatuh || `2025-${String(10 + index).padStart(2, '0')}-05`,
    ...row
  }));
}

/**
 * Data biaya kuliah / SPP.
 * Setiap NIM punya 8 item tagihan untuk satu semester.
 * status: 'unpaid' atau 'lunas'.
 */
const SPP_DATA = {
  '202310001234': {
    student: 'Nadia Farahputri',
    nim: '202310001234',
    prodi: 'Teknik Informatika',
    semester: '2025/2026 - Ganjil',
    kodeSemester: '20252',
    installments: makeInstallments(986248962486438, [
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', amount: 1250000, status: 'unpaid', jatuh: '2025-10-05' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', amount: 1250000, status: 'unpaid', jatuh: '2025-11-05' },
      { desc: 'UTS - Algoritma & Pemrograman', amount: 750000, status: 'lunas', jatuh: '2025-11-20' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', amount: 1250000, status: 'unpaid', jatuh: '2025-12-05' },
      { desc: 'SIP - Praktek Kerja Lapangan', amount: 500000, status: 'unpaid', jatuh: '2025-12-15' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', amount: 1250000, status: 'unpaid', jatuh: '2026-01-05' },
      { desc: 'UTS - Basis Data', amount: 700000, status: 'unpaid', jatuh: '2026-01-20' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', amount: 1250000, status: 'unpaid', jatuh: '2026-02-05' }
    ])
  },
  '202210009876': {
    student: 'Rafif Pratama',
    nim: '202210009876',
    prodi: 'Manajemen Informatika',
    semester: '2025/2026 - Genap',
    kodeSemester: '20253',
    installments: makeInstallments(986248962487001, [
      { desc: 'SPP Semester Genap 2025/2026 - Cicilan ke-1', amount: 1300000, status: 'unpaid', jatuh: '2025-05-05' },
      { desc: 'SPP Semester Genap 2025/2026 - Cicilan ke-2', amount: 1300000, status: 'unpaid', jatuh: '2025-06-05' },
      { desc: 'SPP Semester Genap 2025/2026 - Cicilan ke-3', amount: 1300000, status: 'unpaid', jatuh: '2025-07-05' },
      { desc: 'UTS - Manajemen Keuangan', amount: 800000, status: 'unpaid', jatuh: '2025-07-20' },
      { desc: 'SPP Semester Genap 2025/2026 - Cicilan ke-4', amount: 1300000, status: 'unpaid', jatuh: '2025-08-05' },
      { desc: 'SIP - Magang Industri', amount: 650000, status: 'unpaid', jatuh: '2025-08-20' },
      { desc: 'SPP Semester Genap 2025/2026 - Cicilan ke-5', amount: 1300000, status: 'unpaid', jatuh: '2025-09-05' },
      { desc: 'SPP Semester Genap 2025/2026 - Cicilan ke-6', amount: 1300000, status: 'unpaid', jatuh: '2025-10-05' }
    ])
  },
  '202410005555': {
    student: 'Aulia Safira',
    nim: '202410005555',
    prodi: 'Teknik Elektro',
    semester: '2025/2026 - Ganjil',
    kodeSemester: '20252',
    installments: makeInstallments(986248962487502, [
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', amount: 1150000, status: 'lunas', jatuh: '2025-10-05' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', amount: 1150000, status: 'unpaid', jatuh: '2025-11-05' },
      { desc: 'UTS - Sistem Digital', amount: 650000, status: 'lunas', jatuh: '2025-11-20' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', amount: 1150000, status: 'unpaid', jatuh: '2025-12-05' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', amount: 1150000, status: 'unpaid', jatuh: '2026-01-05' },
      { desc: 'UTS - Elektronika Analog', amount: 700000, status: 'unpaid', jatuh: '2026-01-20' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', amount: 1150000, status: 'unpaid', jatuh: '2026-02-05' },
      { desc: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-6', amount: 1150000, status: 'unpaid', jatuh: '2026-03-05' }
    ])
  }
};

/** Provider pulsa. Prefix dipakai untuk deteksi otomatis dari nomor HP. */
const PROVIDERS = [
  {
    id: 'telkomsel',
    name: 'Telkomsel',
    prefixLabel: '0811–0813, 0821–0822',
    prefixes: ['0811', '0812', '0813', '0821', '0822'],
    color: '#E60012',
    bg: '#FFE5E7',
    initials: 'TS'
  },
  {
    id: 'xl',
    name: 'XL Axiata',
    prefixLabel: '0815–0818, 0856–0858',
    prefixes: ['0815', '0816', '0817', '0818', '0856', '0857', '0858'],
    color: '#6B1FB5',
    bg: '#F0E6FF',
    initials: 'XL'
  },
  {
    id: 'indosat',
    name: 'Indosat Ooredoo',
    prefixLabel: '0819–0820, 0855',
    prefixes: ['0819', '0820', '0855'],
    color: '#003DA5',
    bg: '#E3ECFF',
    initials: 'IO'
  },
  {
    id: 'tri',
    name: 'Tri (3)',
    prefixLabel: '0814, 0859–0860',
    prefixes: ['0814', '0859', '0860'],
    color: '#008C4A',
    bg: '#E3F5E9',
    initials: '3'
  },
  {
    id: 'smartfren',
    name: 'Smartfren',
    prefixLabel: '0882–0889',
    prefixes: ['0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'],
    color: '#00A8E8',
    bg: '#E2F4FA',
    initials: 'SF'
  },
  {
    id: 'axis',
    name: 'Axis',
    prefixLabel: '0831–0833, 0851–0854',
    prefixes: ['0831', '0832', '0833', '0851', '0852', '0853', '0854'],
    color: '#8C1D40',
    bg: '#F9E7EC',
    initials: 'AX'
  }
];

const PULSA_NOMINS = [10000, 25000, 50000, 100000, 200000];

const PACKAGES = [
  { id: 'paket-15', name: 'Paket 15 GB', data: '15 GB / 30 hari', price: 25000 },
  { id: 'paket-25', name: 'Paket 25 GB', data: '25 GB / 30 hari', price: 39000 },
  { id: 'paket-45', name: 'Paket 45 GB', data: '45 GB / 30 hari', price: 59000 },
  { id: 'paket-99', name: 'Paket 99 GB', data: '99 GB / 30 hari', price: 99000 }
];

/** Bank untuk Virtual Account (prefix VA simulasi). */
const BANKS = [
  { id: 'bca', name: 'BCA', prefix: '4012' },
  { id: 'bni', name: 'BNI', prefix: '4011' },
  { id: 'mandiri', name: 'Mandiri', prefix: '4010' }
];

/** Lokasi teller / kasir simulasi. */
const TELLER_LOCATIONS = [
  { name: 'Kantor Kasir BayarKita — Jakarta', address: 'Jl. Melati No. 1, Jakarta Pusat, DKI Jakarta' },
  { name: 'Kantor Kasir BayarKita — Bandung', address: 'Jl. Sudirman No. 22, Bandung, Jawa Barat' },
  { name: 'Kantor Kasir BayarKita — Surabaya', address: 'Jl. Ahmad Yani No. 8, Surabaya, Jawa Timur' }
];
