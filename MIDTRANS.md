# 💳 Panduan Konfigurasi Midtrans LeleKita (Multi-RW & Mandiri)

Dokumen ini berisi panduan praktis dan ringkas untuk menghubungkan sistem pembayaran **Midtrans Payment Gateway** ke platform **LeleKita**, termasuk cara kerja **pembayaran langsung ke rekening masing-masing RW**.

---

## 📌 Bagaimana Sistem Pembayaran LeleKita Bekerja?

Di platform LeleKita, terdapat 2 pilihan alur penerimaan uang:

1. **Model Mandiri per-RW (Rekomendasi)**:
   - Setiap RW memiliki akun Midtrans sendiri.
   - Saat pembeli memesan lele dari titik kolam **RW 06**, pembeli membayar lewat QRIS / Transfer Bank, dan uangnya **langsung masuk ke akun Midtrans & rekening bank RW 06**.
   - Admin RW cukup mengisi *Server Key* & *Client Key* mereka di menu **Profil & Lokasi RW**.

2. **Model Terpusat (Kas Kelurahan)**:
   - Jika suatu RW belum memiliki akun Midtrans sendiri, sistem otomatis menggunakan akun Midtrans utama kelurahan yang disetting di file `.env`.
   - Uang penjualan ditampung di kas kelurahan dan dapat direkapitulasi melalui menu **Laporan & Rekap**.

---

## 🚀 Langkah 1: Registrasi Akun Midtrans

1. Kunjungi portal resmi Midtrans:
   - **Mode Uji Coba (Sandbox / Gratis tanpa verifikasi KTP)**: [https://dashboard.sandbox.midtrans.com/register](https://dashboard.sandbox.midtrans.com/register)
   - **Mode Nyata (Production / Uang Asli)**: [https://dashboard.midtrans.com/register](https://dashboard.midtrans.com/register)
2. Isi nama bisnis (misal: *Budidaya Lele RW 06 Kembangarum*), email, dan nomor WhatsApp.
3. Verifikasi email Anda dan masuk ke Dashboard Midtrans.

---

## 🔑 Langkah 2: Mengambil API Keys (Server Key & Client Key)

Setelah login ke Dashboard Midtrans:

1. Pastikan Anda berada di environment yang tepat (**SANDBOX** untuk uji coba, atau **PRODUCTION** untuk live transaksi nyata).
2. Di sidebar kiri, buka menu **Settings** > **Access Keys**.
3. Anda akan melihat:
   - **Merchant ID** (contoh: `G123456789`)
   - **Client Key** (contoh: `SB-Mid-client-xxxxxxxxxxxxxx`)
   - **Server Key** (contoh: `SB-Mid-server-xxxxxxxxxxxxxx`)

> ⚠️ **PENTING**: *Server Key* bersifat rahasia. Jangan pernah membagikannya ke pihak luar.

---

## ⚙️ Langkah 3: Konfigurasi di LeleKita

### Opsi A: Konfigurasi Mandiri Tiap RW (Uang Masuk ke RW Terkait)
1. Login sebagai Admin RW (misal: `lebarnem@lelekita.id`).
2. Masuk ke menu **Profil & Lokasi RW**.
3. Gulir ke bagian **Penerima Pembayaran & Midtrans Mandiri RW**:
   - Masukkan **Nama Bank** (contoh: `BCA`, `Bank Jateng`, `BRI`, `Mandiri`).
   - Masukkan **Nomor Rekening** dan **Atas Nama Rekening**.
   - Masukkan **Merchant ID**, **Client Key**, dan **Server Key** dari akun Midtrans milik RW tersebut.
4. Klik **Simpan Perubahan Profil RW**.
5. Selesai! Mulai saat ini, setiap pesanan yang dialokasikan ke RW tersebut akan diproses melalui akun Midtrans RW itu sendiri.

---

### Opsi B: Konfigurasi Terpusat Platform (.env)
Buka file `.env` di folder utama proyek LeleKita, lalu sesuaikan nilai berikut:

```env
# Mode Sandbox (false untuk uji coba, true untuk produksi/uang nyata)
MIDTRANS_IS_PRODUCTION=false

# Kunci API Akun Utama Kelurahan
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxxxxxxxxxx
MIDTRANS_MERCHANT_ID=Gxxxxxxxxxx
```

---

## 🌐 Langkah 4: Konfigurasi Webhook (Notifikasi Otomatis)

Agar status pesanan otomatis berubah dari **MENUNGGU PEMBAYARAN** menjadi **DIBAYAR** begitu pembeli selesai transfer/scan QRIS:

1. Di Dashboard Midtrans, buka menu **Settings** > **Configuration**.
2. Pada kolom **Payment Notification URL**, isi alamat webhook LeleKita:
   ```text
   https://domain-anda.com/api/midtrans/webhook
   ```
   *(Untuk pengujian di localhost, Anda bisa menggunakan Ngrok, contoh: `https://abcd-123.ngrok-free.app/api/midtrans/webhook`)*.
3. Pada kolom **Finish Redirect URL** (Opsional), isi:
   ```text
   https://domain-anda.com/pesanan
   ```
4. Klik tombol **Save / Update** di bagian bawah halaman.

---

## 🏦 Langkah 5: Pencairan Dana ke Rekening Bank RW (Disbursement)

Agar uang yang masuk ke Midtrans dapat dicairkan ke rekening bank RW:

1. Masuk ke Dashboard Midtrans Production.
2. Buka menu **Payouts / Billing & Payout** > **Settings**.
3. Daftarkan rekening bank RW (Nama Bank, Nomor Rekening, Nama Pemilik).
4. Anda dapat mengatur penarikan dana secara **Otomatis Harian (Daily Sweep)** atau **Manual (Tarik Saldo Kapan Saja)** langsung ke rekening bank pengurus RW.

---

## 🧪 Langkah 6: Cara Uji Coba Pembayaran (Sandbox Simulator)

Jika menggunakan mode Sandbox, Anda **TIDAK PERLU** menggunakan uang sungguhan:

1. Lakukan checkout pesanan lele di website LeleKita sampai muncul pop-up Midtrans Snap.
2. Pilih metode pembayaran:
   - **QRIS**: Scan QR menggunakan simulator Midtrans: [https://simulator.sandbox.midtrans.com/qris/index](https://simulator.sandbox.midtrans.com/qris/index)
   - **BCA / BRI / Mandiri Virtual Account**: Salin nomor VA lalu bayar melalui: [https://simulator.sandbox.midtrans.com/openapi/va/index](https://simulator.sandbox.midtrans.com/openapi/va/index)
   - **Kartu Kredit Dummy**: Gunakan nomor kartu pengujian resmi Midtrans:
     - Nomor Kartu: `4811 1111 1111 1114`
     - CVV: `123`
     - Masa Berlaku: Bulan & Tahun masa depan (misal: `12/28`)
     - Kode OTP 3DS: `112233`
3. Setelah klik bayar di simulator, kembali ke LeleKita dan pesanan Anda akan langsung berstatus **DIBAYAR / SIAP DIAMBIL**!

---

## ❓ FAQ & Bantuan

- **Bagaimana jika RW A tidak punya akun Midtrans?**  
  Tidak masalah! Kolom Midtrans di RW A cukup dikosongkan. Sistem secara cerdas akan mengalihkan pembayaran ke akun penampung kelurahan (Opsi B).
- **Apakah satu website bisa menampung banyak akun Midtrans sekaligus?**  
  **Ya!** Sistem LeleKita telah dibangun dengan arsitektur multi-merchant dinamis. Snap Token di-generate secara real-time berdasarkan Server Key milik RW penerima pesanan.
