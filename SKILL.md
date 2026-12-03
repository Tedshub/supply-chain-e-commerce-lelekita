---
name: lelekita-development
description: Panduan pengembangan LeleKita, marketplace lele segar berbasis jaringan RW (Laravel + Inertia + React.js + MySQL). Gunakan skill ini setiap kali mengerjakan apa pun di project LeleKita — landing page, katalog produk, keranjang, checkout, pembayaran Midtrans, stock opname RW, penyimpanan lokasi RW (latitude/longitude), alokasi stok ke RW terdekat, penggeseran lokasi pengambilan oleh admin RW, dashboard superadmin, migration, model, controller, policy, atau halaman React. Wajib dibaca sebelum menulis kode agar konsisten dengan 3 role (user, admin RW, superadmin), alur alokasi stok otomatis, status pesanan/pembayaran, integrasi Midtrans, dan arahan desain visual landing page. Trigger juga jika user menyebut "LeleKita", "stock opname RW", "RW terdekat", "geser lokasi pengambilan", atau "Midtrans" di project ini, walau tidak menyebut nama skill.
---

# LeleKita — Panduan Pengembangan

LeleKita adalah web penjualan **lele segar** yang stoknya dikelola oleh **RW** (kolam warga). Pembeli memesan lewat web, sistem otomatis mengambilkan stok dari **RW terdekat** dengan lokasi pembeli, lalu pembeli membayar lewat **Midtrans** dan mengambil lele di RW tersebut.

Baca skill ini sebelum membuat migration, model, controller, request, policy, service, atau halaman React baru.


## 1. Role & Hak Akses

Pengunjung belum login (guest) **bukan role database**: boleh melihat landing page & katalog, tapi wajib login/register untuk checkout.

| Role | Siapa | Fokus Akses |
|---|---|---|
| `user` | Pembeli | Lihat katalog, atur lokasi, keranjang, checkout, bayar via Midtrans, lihat riwayat & status pesanan |
| `admin` | Admin RW (terikat ke satu RW) | Kelola profil & lokasi RW-nya, stock opname, lihat pesanan yang dialokasikan ke RW-nya, tandai siap diambil/selesai, **menggeser lokasi pengambilan** |
| `superadmin` | Pengelola pusat | Kelola semua RW & admin, kelola semua pembayaran & pesanan, master produk/harga, laporan, override apa pun |

| Fitur | User | Admin RW | Superadmin |
|---|---|---|---|
| Lihat katalog & stok tersedia | ✓ | ✓ | ✓ |
| Checkout & bayar | ✓ | — | — |
| Lihat pesanan | milik sendiri | pesanan yang dialokasikan ke RW-nya | semua |
| Stock opname | — | RW sendiri | semua RW |
| Edit data & lat/long RW | — | RW sendiri (lat/long) | semua RW |
| Geser lokasi pengambilan | — | ✓ (lihat §5) | ✓ |
| Kelola pembayaran / refund / rekonsiliasi Midtrans | — | — | ✓ |
| Kelola RW, admin, user, produk, harga | — | — | ✓ |

Implementasi: route group + middleware role (`role:user`, `role:admin`, `role:superadmin`), dan **Policy** untuk cek kepemilikan (admin RW A tidak boleh membuka pesanan/stok RW B; user hanya boleh melihat pesanannya sendiri). Jangan hanya mengandalkan `if` di controller.

---

## 2. Konvensi Kode (WAJIB)

- **Variabel lokal dalam bahasa Indonesia** (PHP & JS/React): `$rwTerdekat`, `$stokTersedia`, `$jumlahKurang`, `const [lokasiUser, setLokasiUser] = useState(...)`.
- **Struktur framework tetap bahasa Inggris**: nama tabel/kolom/model/controller/request/policy/route/migration standar Laravel (`orders`, `OrderController`, `StoreOrderRequest`). Isi logic di dalamnya boleh pakai variabel Indonesia.
- PSR-12 untuk PHP; ikuti ESLint/Prettier project untuk JS.
- Validasi lewat **Form Request**, bukan inline di controller.
- Data ke Inertia lewat **Eloquent Resource**, jangan kirim model mentah.
- Status memakai **PHP native enum**, bukan string bebas (lihat §6).
- Logic bisnis berat (alokasi stok, hitung jarak, geser lokasi, proses webhook) ditaruh di **Service class** (`app/Services`), bukan di controller. Bungkus operasi yang mengubah stok dalam `DB::transaction` dengan **row lock** (`lockForUpdate()`), supaya dua pembeli tidak mengambil stok yang sama.

---

## 3. Struktur Database Inti

| Tabel | Isi penting |
|---|---|
| `users` | akun, `role` (user/admin/superadmin), `rw_id` nullable (terisi untuk admin RW), lokasi default user (`latitude`, `longitude`, `alamat`) |
| `rws` | nama (mis. "RW 04 Sukamaju"), alamat, `latitude` `decimal(10,7)`, `longitude` `decimal(10,7)`, `is_active`, kontak, jam pengambilan |
| `products` | nama (Lele konsumsi, Paket keluarga, Lele bersih), harga, satuan, `kg_per_unit`, label (Paling laris/Hemat/Siap masak), gambar |
| `rw_stocks` | `rw_id`, `product_id`, `stok_kg` (stok aktual saat ini), `stok_dipesan_kg` (sedang di-reserve) |
| `stock_opnames` | `rw_id`, `product_id`, `stok_sistem`, `stok_fisik`, `selisih`, `catatan`, `dilakukan_oleh`, `tanggal` |
| `stock_movements` | log mutasi stok: `rw_id`, `product_id`, `jenis` (opname/reservasi/rilis/keluar/transfer), `jumlah`, `referensi` (polymorphic), `waktu` |
| `orders` | `user_id`, kode pesanan, lokasi user saat checkout (lat/long snapshot), total, `status`, `expired_at` |
| `order_items` | `order_id`, `product_id`, qty, harga saat beli |
| `order_allocations` | **inti alokasi**: `order_item_id`, `rw_id`, `jumlah_kg`, `jarak_km`, `status`, `dialokasikan_oleh` (sistem/admin), `dialihkan_dari_rw_id` nullable |
| `payments` | `order_id`, `midtrans_order_id`, `snap_token`, `metode`, `gross_amount`, `status`, `payload_notifikasi` (JSON), `paid_at` |
| `pickup_logs` | riwayat penggeseran lokasi: `order_allocation_id`, `dari_rw_id`, `ke_rw_id`, `alasan`, `dilakukan_oleh`, `waktu` |

Index: `rws(latitude, longitude)`, unique `rw_stocks(rw_id, product_id)`, unique `payments.midtrans_order_id`.

---

## 4. Stock Opname RW

- Setiap RW melakukan **stock opname** berkala: admin RW memasukkan `stok_fisik` per produk → sistem menghitung `selisih` terhadap `stok_sistem` → simpan di `stock_opnames` → **perbarui `rw_stocks.stok_kg`** ke angka fisik → catat di `stock_movements`.
- Selisih harus punya `catatan` (wajib jika selisih ≠ 0).
- Opname tidak boleh membuat stok lebih kecil dari `stok_dipesan_kg` tanpa peringatan jelas (ada pesanan aktif yang sudah di-reserve). Tampilkan warning dan minta konfirmasi; jangan diam-diam membatalkan reservasi.
- **Stok tersedia** = `stok_kg − stok_dipesan_kg`. Angka inilah yang dipakai katalog & alokasi, bukan `stok_kg` mentah.
- Admin RW hanya boleh opname RW miliknya (Policy). Superadmin boleh semua.
- Lokasi RW disimpan lengkap dengan **latitude & longitude**. Form RW sebaiknya memakai peta (pilih titik → isi lat/long otomatis) + input manual sebagai cadangan. Validasi: lat −90..90, long −180..180.

---

## 5. Alur Inti: Alokasi Stok & Pergeseran Lokasi Pengambilan

### 5.1 Alokasi otomatis ke RW terdekat

```
1. User menentukan lokasi (geolocation browser / pilih di peta / ketik alamat) → simpan lat/long.
2. User pilih produk & qty → checkout.
3. Sistem hitung jarak user ke setiap RW aktif (Haversine), urutkan dari terdekat.
4. Untuk tiap order_item, ambil stok dari RW terdekat yang punya stok tersedia.
5. Jika stok RW terdekat KURANG → ambil sisanya dari RW terdekat berikutnya,
   dan seterusnya sampai kebutuhan terpenuhi (satu item bisa terbagi ke beberapa RW).
6. Jika total stok semua RW tidak cukup → tolak checkout dengan pesan jelas
   (jangan buat pesanan setengah jadi).
7. Reservasi stok (stok_dipesan_kg += jumlah) di dalam DB::transaction + lockForUpdate.
8. Buat order_allocations (rw_id, jumlah_kg, jarak_km, dialokasikan_oleh = sistem).
9. Buat transaksi Midtrans; reservasi ditahan sampai pesanan expired atau dibayar.
```

Rincian penting:
- **Haversine** di service terpisah (`HitungJarakService`), bukan di Blade/React. Untuk dataset kecil cukup dihitung di PHP/SQL; beri batas jarak maksimum (config, mis. `lelekita.jarak_maks_km`) agar RW yang terlalu jauh tidak dipilih.
- Jika pesanan terbagi ke lebih dari satu RW, **tampilkan jelas ke user** lokasi pengambilan masing-masing beserta jumlahnya, dan beri tahu bahwa pengambilan ada di lebih dari satu titik.
- Preferensi: usahakan **meminimalkan jumlah RW** per pesanan (habiskan RW terdekat dulu, jangan sebar tipis ke banyak RW).
- Alokasi disimpan sebagai **snapshot** (`jarak_km`, lokasi user saat checkout), jadi hasilnya tidak berubah jika stok RW berubah kemudian.

### 5.2 Admin menggeser lokasi pengambilan

Contoh: user dekat RW 1 sehingga dialokasikan ke RW 1, tapi admin boleh memindahkan pengambilan ke RW 3. Berlaku **juga** untuk alokasi hasil limpahan otomatis (kasus stok kurang, §5.1 langkah 5).

Aturan:
1. Hanya **admin RW yang memegang alokasi tersebut** dan **superadmin** yang boleh menggeser. Admin RW lain tidak.
2. RW tujuan wajib **aktif** dan punya **stok tersedia ≥ jumlah** yang digeser. Jika tidak cukup, tolak dengan pesan jelas (boleh digeser sebagian ke beberapa RW bila fitur split diaktifkan).
3. Proses dalam satu `DB::transaction` + `lockForUpdate` pada kedua `rw_stocks`: **rilis reservasi di RW asal**, **reservasi di RW tujuan**, update `order_allocations.rw_id`, isi `dialihkan_dari_rw_id`.
4. Wajib isi **alasan** pergeseran; catat di `pickup_logs` dan `stock_movements`.
5. Hanya bisa digeser selama status alokasi belum `DIAMBIL`/`SELESAI` (lihat §6).
6. Setelah digeser, **notifikasi user** (email/database notification) berisi lokasi pengambilan baru, alamat, dan jam pengambilan. Halaman detail pesanan user harus menampilkan lokasi terbaru.
7. Stok RW asal & tujuan di dashboard harus langsung mencerminkan perubahan.

Implementasikan lewat satu method service, mis. `PengalihanLokasiService::geser($alokasi, $rwTujuan, $alasan, $pelaku)`. Controller hanya memanggilnya.

> **Catatan keputusan produk (belum dikonfirmasi):** apakah RW tujuan perlu *menyetujui* pergeseran, atau cukup otomatis jika stok cukup. Default skill ini: **otomatis jika stok cukup**. Jika user meminta persetujuan RW tujuan, tambahkan status `MENUNGGU_PERSETUJUAN` pada pergeseran.

---

## 6. Status (State Machine)

Definisikan sebagai PHP enum; transisi hanya lewat method khusus di Model/Service, **jangan set kolom status langsung dari controller**.

**Pesanan (`orders.status`):**
`MENUNGGU_PEMBAYARAN → DIBAYAR → SIAP_DIAMBIL → SELESAI`
cabang: `MENUNGGU_PEMBAYARAN → KEDALUWARSA / DIBATALKAN` (reservasi stok dirilis), `DIBAYAR → DIBATALKAN` (refund ditangani superadmin).

**Alokasi (`order_allocations.status`):** `DIRESERVASI → SIAP_DIAMBIL → DIAMBIL` (atau `DIRILIS` jika batal/expired).

**Pembayaran (`payments.status`):** `PENDING → SETTLEMENT / DENY / CANCEL / EXPIRE / REFUND` (petakan dari `transaction_status` Midtrans).

Aturan stok terkait status:
- Checkout → **reservasi** (`stok_dipesan_kg` naik).
- Dibayar → reservasi tetap ditahan; stok fisik berkurang saat **DIAMBIL** (`stok_kg` dan `stok_dipesan_kg` sama-sama turun).
- Kedaluwarsa/batal → **rilis reservasi**. Jadwalkan job/scheduler yang melepas pesanan `MENUNGGU_PEMBAYARAN` melewati `expired_at` (selaraskan dengan masa berlaku Snap, mis. 24 jam atau sesuai config).
- Pesanan dengan beberapa alokasi dianggap `SELESAI` hanya jika **semua alokasi** `DIAMBIL`.

---

## 7. Integrasi Midtrans

Gunakan **Midtrans Snap** (sandbox saat development). Cek `composer.json` dulu; jika belum ada, pasang `midtrans/midtrans-php`.

- Key (`MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION`) hanya di `.env` + `config/midtrans.php`. **Jangan commit key, jangan kirim server key ke frontend.**
- Alur:
  1. Backend membuat `Snap::getSnapToken` dengan `order_id` unik (mis. `LELE-{kode}-{timestamp}`), `gross_amount` (integer rupiah), item, dan data customer. **Total selalu dihitung di server**, jangan percaya angka dari frontend.
  2. Frontend memuat `snap.js` (client key) dan memanggil `window.snap.pay(snapToken)`.
  3. Status final **hanya dari webhook (HTTP Notification) Midtrans**, bukan dari callback `onSuccess` di browser.
- **Endpoint webhook** (`POST /midtrans/notification`):
  - Di luar middleware `auth` dan dikecualikan dari CSRF.
  - **Verifikasi `signature_key`** = `sha512(order_id + status_code + gross_amount + serverKey)`; tolak jika tidak cocok.
  - **Idempotent**: notifikasi bisa datang berulang/urutan terbalik. Abaikan transisi mundur (mis. `settlement` tidak boleh ditimpa `pending`).
  - Petakan `transaction_status` (+ `fraud_status`) ke `StatusPembayaran`; simpan payload mentah di `payments.payload_notifikasi`.
  - `settlement`/`capture` (fraud accept) → order `DIBAYAR`. `expire`/`cancel`/`deny` → order `KEDALUWARSA`/`DIBATALKAN` + rilis reservasi.
  - Seluruh pembaruan dalam transaksi database.
- Halaman finish/redirect hanya menampilkan status terbaru dari database, bukan menentukan status.
- Superadmin punya halaman **kelola pembayaran**: daftar transaksi, filter status, detail payload, cek status ulang ke Midtrans (`Transaction::status`), dan penanganan refund/cancel.

---

## 8. Frontend (Inertia + React)

```
resources/js/Pages/
├── Public/            # Landing, katalog, detail produk
├── Auth/              # bawaan Breeze
├── User/              # Keranjang, Checkout, Pesanan, DetailPesanan
├── Admin/             # (admin RW) Dashboard, StockOpname, Pesanan, GeserLokasi, ProfilRW
└── Superadmin/        # Dashboard, Rw, Admin, Produk, Pembayaran, Pesanan, Laporan
```

- Gunakan `useForm` Inertia untuk semua form (bukan `fetch`/`axios` manual).
- Komponen reusable di `resources/js/Components/` (ProductCard, BadgeStatus, KartuRW, PetaLokasi, StepCaraKerja).
- Kirim status sebagai `{ value, label }` lewat Resource, untuk badge berwarna.
- Peta lokasi: gunakan **Leaflet + OpenStreetMap** (tanpa API key) kecuali user meminta Google Maps. Cek `package.json` dulu sebelum menambah dependency.
- Tampilkan stok **tersedia** per RW, bukan stok mentah.

---

## 9. Arahan Desain Landing Page (referensi: PDF yang dilampirkan user)

Landing page mengikuti referensi visual yang diberikan user. **Ganti merek menjadi "LeleKita"** (referensi masih bertuliskan "Katele"; jangan tulis "Katele" di hasil akhir). Gaya: bersih, hangat, modern, banyak ruang kosong, sudut membulat besar.

**Palet (perkiraan dari referensi, boleh disempurnakan):**
| Peran | Warna |
|---|---|
| Teks & section gelap | hijau tua `#17302B` |
| Aksen utama / headline kedua | hijau `#2F6B4F` |
| Aksen terang / tombol di area gelap | hijau muda `#8DBF6A` |
| CTA & label kecil | koral `#EE7358` |
| Latar | krem/putih tulang `#F6F2EA` dan putih |

**Tipografi:** sans-serif geometris modern (mis. *DM Sans* via Google Fonts, fallback `system-ui`). Headline besar tebal, dua baris, baris kedua berwarna hijau aksen. Label kecil huruf kapital berspasi lebar (eyebrow) berwarna koral.

**Struktur section (urutan dari atas):**
1. **Navbar**: logo "lelekita." (titik beraksen), tautan *Cara kerja · Produk segar · Jaringan RW*, tombol pill hijau tua "Mulai belanja".
2. **Hero** (2 kolom): badge "Segar hari ini", headline ("Lele segar, dekat dan pasti."), paragraf pendek, **kartu input lokasi pengambilan** + tombol koral "Cari stok", bukti sosial (avatar + "1.200+ keluarga sudah makan enak"). Kanan: kartu gambar besar membulat dengan chip "Tersedia sekarang · 480 kg lele segar" dan info RW terdekat (nama RW, jarak, "stok aman") + tombol panah bulat.
3. **Panen hari ini**: grid 3 kartu produk (Lele konsumsi, Paket keluarga, Lele bersih) dengan gambar, label pill (Paling laris / Hemat 10% / Siap masak), nama, harga + satuan, tombol "Tambah ke keranjang +". Tautan "Lihat semua produk →".
4. **Dari RW, untuk rumahmu**: penjelasan singkat + 3 langkah bernomor besar hijau muda (01 Tentukan lokasi, 02 Pilih ikan segar, 03 Bayar, lalu ambil). Sesuaikan teks langkah 03 dengan Midtrans dan fakta bahwa admin RW bisa menggeser lokasi pengambilan.
5. **Jaringan LeleKita** (section hijau tua): headline, paragraf (RW mencatat stok & titik lokasi lengkap; admin memastikan ada rencana cadangan), tombol "Cari RW terdekat". Kanan: kartu peta dengan titik RW, label "Kamu di sini · RW terdekat", "N RW aktif di sekitar kamu", "Real-time stock".
6. **Footer**: logo, tagline, hak cipta.

**Aturan desain:**
- Gambar referensi (penyelam, hidangan, dll.) hanyalah **placeholder**. Gunakan foto **lele/kolam/olahan lele** yang relevan; jika belum ada aset, pakai placeholder netral bertanda jelas, jangan pakai foto yang tidak relevan.
- Angka di landing (480 kg, 1.200+, 48 RW) harus **dinamis dari database** (agregat stok tersedia, jumlah RW aktif), bukan hardcode, kecuali masih tahap mockup dan diberi tanda jelas.
- Responsif mobile-first (mayoritas pembeli lewat HP): hero menumpuk vertikal, grid produk 1 kolom di mobile.
- Aksesibilitas: kontras teks memadai, `alt` pada gambar, tombol punya label.
- Teks antarmuka seluruhnya **bahasa Indonesia**.
- Jika tersedia skill `frontend-design`, baca juga untuk menjaga kualitas visual, tetapi **referensi PDF user tetap menjadi acuan utama**.

---

## 10. Library yang Direkomendasikan

Selalu cek `composer.json` / `package.json` dulu; jika sudah ada, pakai yang ada. Jika menambah, beri tahu user apa yang ditambahkan dan alasannya.

| Kebutuhan | Pilihan |
|---|---|
| Role (user/admin/superadmin) | `spatie/laravel-permission` atau kolom `role` + enum sederhana (cukup untuk 3 role tetap) |
| Pembayaran | `midtrans/midtrans-php` |
| Peta | `leaflet` + `react-leaflet` |
| Jarak | Haversine buatan sendiri (tanpa package) |
| Notifikasi | Laravel Notification bawaan (mail + database) |
| Export laporan | CSV native PHP atau `maatwebsite/excel` bila diminta |

---

## 11. Testing yang Wajib Ada

Tulis feature test (Pest/PHPUnit) untuk logika yang paling rawan salah:
- Alokasi memilih RW terdekat; limpah ke RW berikutnya saat stok kurang; tolak jika total stok tidak cukup.
- Dua checkout bersamaan tidak membuat stok minus (race condition).
- Penggeseran lokasi: berhasil saat stok cukup, gagal saat kurang, gagal oleh admin RW yang bukan pemegang alokasi, log tercatat, stok kedua RW benar.
- Webhook Midtrans: signature salah ditolak, notifikasi ganda idempotent, `expire` merilis reservasi.
- Policy: admin RW A tidak bisa melihat/mengubah data RW B; user tidak bisa melihat pesanan user lain.
- Stock opname memperbarui stok & mencatat mutasi.

---

## 12. Checklist Sebelum Commit Fitur Baru

- [x] Variabel lokal PHP & JS berbahasa Indonesia; nama tabel/class/route tetap Inggris.
- [x] Perubahan stok selalu lewat service dalam `DB::transaction` + `lockForUpdate`, dan tercatat di `stock_movements`.
- [x] Katalog & alokasi memakai **stok tersedia** (stok − dipesan).
- [x] Status berubah lewat method khusus/enum, bukan set kolom langsung.
- [x] Otorisasi lewat Policy + middleware role; admin RW terbatas ke RW sendiri.
- [x] Total harga dihitung di server; status pembayaran final hanya dari webhook yang sudah diverifikasi signature-nya.
- [x] Key Midtrans hanya di `.env`; tidak ada secret di frontend atau di repo.
- [x] Pergeseran lokasi mencatat alasan, mengirim notifikasi ke user, dan menyesuaikan stok kedua RW.
- [x] Landing page mengikuti referensi, bermerek "LeleKita", responsif, angka dinamis.
- [x] Dependency baru sudah dicek di `composer.json`/`package.json` dan diberitahukan ke user.


aku ingin menambahkan fitur atau halaman baru "User" yang dapat diakses user role superadmin, dimana pada halaman User terdapat list semua user yang terdaftar legkap dengan badge identitas rolenya, terdapat pagination, search user berdasarkan nama atau email, dan setiap user dapat dimanajemen update passwordnya atau dihapus akunnya, terdapat juga button tambah user dengan isian sama seperti saat registrasi akun namun ada pilihan role yang akan digunakan user yang ingin ditambahkan superadmin.

kerjakan dengan efektif