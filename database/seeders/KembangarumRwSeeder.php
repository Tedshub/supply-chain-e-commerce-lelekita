<?php

namespace Database\Seeders;

use App\Enums\StockMovementType;
use App\Enums\UserRole;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\StockMovement;
use App\Models\StockOpname;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class KembangarumRwSeeder extends Seeder
{
    /**
     * Run the database seeds for Kelurahan Kembangarum, Semarang Barat.
     * Titik patokan: -6.995549, 110.373614
     */
    public function run(): void
    {
        // Pastikan produk lele sudah tersedia
        $daftarProduk = Product::where('is_active', true)->get();
        if ($daftarProduk->isEmpty()) {
            $dataProduk = [
                [
                    'nama' => 'Lele Konsumsi Segar',
                    'slug' => 'lele-konsumsi-segar',
                    'deskripsi' => 'Lele hidup segar ukuran 7-8 ekor per kilogram. Daging kenyal, tidak berbau tanah, kaya protein dan omega-3.',
                    'harga' => 28000,
                    'satuan' => 'kg',
                    'kg_per_unit' => 1.0,
                    'label' => 'Paling laris',
                    'gambar' => '/lele.png',
                ],
                [
                    'nama' => 'Paket Lele Keluarga',
                    'slug' => 'paket-lele-keluarga',
                    'deskripsi' => 'Paket hemat 3 kg lele hidup segar cocok untuk santap bersama keluarga besar atau persediaan mingguan.',
                    'harga' => 78000,
                    'satuan' => 'paket (3 kg)',
                    'kg_per_unit' => 3.0,
                    'label' => 'Hemat 10%',
                    'gambar' => '/lele.png',
                ],
                [
                    'nama' => 'Lele Bersih Siap Masak',
                    'slug' => 'lele-bersih-siap-masak',
                    'deskripsi' => 'Lele segar yang sudah dibersihkan dari isi perut dan insang, dimarinasi jeruk nipis & garam, siap digoreng atau dibakar.',
                    'harga' => 34000,
                    'satuan' => 'kg',
                    'kg_per_unit' => 1.0,
                    'label' => 'Siap masak',
                    'gambar' => '/lele.png',
                ],
            ];

            foreach ($dataProduk as $item) {
                Product::firstOrCreate(['slug' => $item['slug']], $item);
            }

            $daftarProduk = Product::where('is_active', true)->get();
        }

        // Data 9 Kolam RW & Kelurahan Kembangarum, Semarang Barat
        $daftarRwKembangarum = [
            [
                'nama' => "Bang Ud's - Kelurahan",
                'alamat' => 'Kantor Kelurahan Kembangarum, Jl. Abdulrahman Saleh No. 278, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.995549,
                'longitude' => 110.373614,
                'kontak' => '081228100001 (Bang Ud)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Sentra percontohan budidaya bioflok Kelurahan Kembangarum, Semarang Barat. Lele sehat, terawat, dan pakan terkontrol.',
                'admin_name' => "Admin Bang Ud's (Kelurahan)",
                'admin_email' => 'banguds@lelekita.id',
                'no_hp' => '081228100001',
                'stok_awal' => [150.0, 120.0, 80.0],
            ],
            [
                'nama' => 'Migunani - KWT',
                'alamat' => 'Kebun & Kolam KWT Migunani, Jl. Borobudur Timur Raya No. 14, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.993820,
                'longitude' => 110.375120,
                'kontak' => '081228100002 (Ibu Sri KWT)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Kelompok Wanita Tani (KWT) Migunani Kembangarum. Budidaya lele bioflok terpadu dengan sayuran segar perkotaan.',
                'admin_name' => 'Admin Migunani (KWT)',
                'admin_email' => 'migunani@lelekita.id',
                'no_hp' => '081228100002',
                'stok_awal' => [110.0, 90.0, 60.0],
            ],
            [
                'nama' => 'Lebarnem - RW 06',
                'alamat' => 'Balai Warga RW 06, Jl. Untung Suropati RT 03/RW 06, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.997150,
                'longitude' => 110.372100,
                'kontak' => '081228100003 (Pak Joko RW 06)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Kelompok budidaya lele mandiri Lebarnem warga RW 06 Kembangarum. Lele aktif dan lincah dari kolam terpal bersih.',
                'admin_name' => 'Admin Lebarnem (RW 06)',
                'admin_email' => 'lebarnem@lelekita.id',
                'no_hp' => '081228100003',
                'stok_awal' => [125.0, 95.0, 70.0],
            ],
            [
                'nama' => 'Mina Wiguna - RW 07',
                'alamat' => 'Kolam Budidaya Mina Wiguna, Jl. Srikandi Raya RT 02/RW 07, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.994210,
                'longitude' => 110.371850,
                'kontak' => '081228100004 (Pak Bambang RW 07)',
                'jam_buka' => '07:30:00',
                'jam_tutup' => '16:30:00',
                'deskripsi' => 'Kelompok Mina Wiguna RW 07 Kembangarum. Pakan probiotik bermutu, penimbangan akurat, siap melayani warga setiap hari.',
                'admin_name' => 'Admin Mina Wiguna (RW 07)',
                'admin_email' => 'minawiguna@lelekita.id',
                'no_hp' => '081228100004',
                'stok_awal' => [140.0, 110.0, 75.0],
            ],
            [
                'nama' => 'Berkah Leleku - RW 08',
                'alamat' => 'Pos Ronda & Kolam RW 08, Jl. Wologito Tengah RT 04/RW 08, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.998200,
                'longitude' => 110.374800,
                'kontak' => '081228100005 (Pak Slamet RW 08)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Sentra budidaya Berkah Leleku RW 08 Kembangarum. Lele sehat terjamin langsung angkat dari kolam saat pesanan diambil.',
                'admin_name' => 'Admin Berkah Leleku (RW 08)',
                'admin_email' => 'berkahleleku@lelekita.id',
                'no_hp' => '081228100005',
                'stok_awal' => [100.0, 85.0, 55.0],
            ],
            [
                'nama' => 'Lek Kawet - RW 09',
                'alamat' => 'Sentra Kolam Lek Kawet, Jl. Muradi No. 56 RT 01/RW 09, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.992600,
                'longitude' => 110.373400,
                'kontak' => '081228100006 (Pak Haryono RW 09)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Kelompok tani lele Lek Kawet RW 09 Kembangarum. Panen rutin terjadwal dengan kualitas lele daging padat lezat.',
                'admin_name' => 'Admin Lek Kawet (RW 09)',
                'admin_email' => 'lekkawet@lelekita.id',
                'no_hp' => '081228100006',
                'stok_awal' => [130.0, 100.0, 65.0],
            ],
            [
                'nama' => 'Lee Kung - RW 10',
                'alamat' => 'Taman Kolam Lee Kung, Jl. Pasadena Cluster B RT 03/RW 10, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.996800,
                'longitude' => 110.376900,
                'kontak' => '081228100007 (Pak Danang RW 10)',
                'jam_buka' => '07:00:00',
                'jam_tutup' => '16:00:00',
                'deskripsi' => 'Budidaya lele Lee Kung lingkungan RW 10 Kembangarum. Sirkulasi air mengalir, lingkungan bersih dan higienis.',
                'admin_name' => 'Admin Lee Kung (RW 10)',
                'admin_email' => 'leekung@lelekita.id',
                'no_hp' => '081228100007',
                'stok_awal' => [115.0, 95.0, 60.0],
            ],
            [
                'nama' => 'Bang Sul - RW 11',
                'alamat' => 'Kolam Bioflok Bang Sul, Jl. Untung Suropati Gg. 4 RT 02/RW 11, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.999100,
                'longitude' => 110.371200,
                'kontak' => '081228100008 (Bang Sul RW 11)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Kelompok Bang Sul RW 11 Kembangarum. Penyedia lele segar konsumsi dengan layanan pembersihan gratis.',
                'admin_name' => 'Admin Bang Sul (RW 11)',
                'admin_email' => 'bangsul@lelekita.id',
                'no_hp' => '081228100008',
                'stok_awal' => [145.0, 115.0, 85.0],
            ],
            [
                'nama' => 'Leleku Berkah - RW 12',
                'alamat' => 'Pusat Budidaya Leleku Berkah, Jl. Borobudur Selatan RT 05/RW 12, Kembangarum, Kec. Semarang Barat, Kota Semarang',
                'latitude' => -6.993400,
                'longitude' => 110.376800,
                'kontak' => '081228100009 (Pak Agus RW 12)',
                'jam_buka' => '08:00:00',
                'jam_tutup' => '17:00:00',
                'deskripsi' => 'Kelompok Leleku Berkah RW 12 Kembangarum. Kolam terpal kapasitas besar untuk memenuhi pasokan keluarga dan UMKM kuliner.',
                'admin_name' => 'Admin Leleku Berkah (RW 12)',
                'admin_email' => 'lelekuberkah@lelekita.id',
                'no_hp' => '081228100009',
                'stok_awal' => [160.0, 130.0, 90.0],
            ],
        ];

        $bankOptions = ['Bank BRI', 'Bank BNI', 'Bank BCA', 'Bank BTN', 'Bank Jateng', 'Seabank'];

        foreach ($daftarRwKembangarum as $idxRw => $dataRw) {
            $selectedBank = $bankOptions[$idxRw % count($bankOptions)];

            // 1. Buat atau perbarui data RW
            $rw = Rw::updateOrCreate(
                ['nama' => $dataRw['nama']],
                [
                    'alamat' => $dataRw['alamat'],
                    'latitude' => $dataRw['latitude'],
                    'longitude' => $dataRw['longitude'],
                    'is_active' => true,
                    'kontak' => $dataRw['kontak'],
                    'jam_buka' => $dataRw['jam_buka'],
                    'jam_tutup' => $dataRw['jam_tutup'],
                    'deskripsi' => $dataRw['deskripsi'],
                    'nama_bank' => $selectedBank,
                    'nomor_rekening' => '502'.str_pad((string) ($idxRw + 101), 7, '0', STR_PAD_RIGHT),
                    'atas_nama_rekening' => 'Kas '.$dataRw['nama'],
                ]
            );

            // 2. Buat atau perbarui akun Admin RW
            $adminUser = User::updateOrCreate(
                ['email' => $dataRw['admin_email']],
                [
                    'name' => $dataRw['admin_name'],
                    'password' => Hash::make('password'),
                    'role' => UserRole::Admin,
                    'rw_id' => $rw->id,
                    'latitude' => $dataRw['latitude'],
                    'longitude' => $dataRw['longitude'],
                    'alamat' => $dataRw['alamat'],
                    'no_hp' => $dataRw['no_hp'],
                ]
            );

            // 3. Inisialisasi stok produk untuk RW ini
            foreach ($daftarProduk as $idx => $produk) {
                $stokAwalKg = $dataRw['stok_awal'][$idx] ?? 100.0;

                $rwStock = RwStock::updateOrCreate(
                    ['rw_id' => $rw->id, 'product_id' => $produk->id],
                    [
                        'stok_kg' => $stokAwalKg,
                        'stok_dipesan_kg' => 0.0,
                    ]
                );

                // Catat mutasi awal dan stock opname jika belum ada
                $opnameAda = StockOpname::where('rw_id', $rw->id)
                    ->where('product_id', $produk->id)
                    ->exists();

                if (! $opnameAda) {
                    StockOpname::create([
                        'rw_id' => $rw->id,
                        'product_id' => $produk->id,
                        'stok_sistem' => 0.0,
                        'stok_fisik' => $stokAwalKg,
                        'selisih' => $stokAwalKg,
                        'catatan' => 'Inisialisasi stok awal kolam lele Kembangarum',
                        'dilakukan_oleh' => $adminUser->id,
                        'tanggal' => now(),
                    ]);

                    StockMovement::create([
                        'rw_id' => $rw->id,
                        'product_id' => $produk->id,
                        'jenis' => StockMovementType::Opname,
                        'jumlah' => $stokAwalKg,
                        'catatan' => 'Panen perdana bioflok Kembangarum',
                        'dilakukan_oleh' => $adminUser->id,
                    ]);
                }
            }
        }

        // 4. Tambahkan akun pembeli demo yang berlokasi di Kembangarum
        User::updateOrCreate(
            ['email' => 'warga.kembangarum@lelekita.id'],
            [
                'name' => 'Pak Santoso (Warga Kembangarum)',
                'password' => Hash::make('password'),
                'role' => UserRole::User,
                'latitude' => -6.995000,
                'longitude' => 110.373000,
                'alamat' => 'Jl. Abdulrahman Saleh No. 250, Kembangarum, Semarang Barat',
                'no_hp' => '081229988771',
            ]
        );
    }
}
