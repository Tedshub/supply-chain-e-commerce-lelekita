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

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Akun Superadmin
        $superadmin = User::firstOrCreate(
            ['email' => 'superadmin@lelekita.id'],
            [
                'name' => 'Superadmin LeleKita',
                'password' => Hash::make('password'),
                'role' => UserRole::Superadmin,
                'no_hp' => '08110000001',
            ]
        );

        // 2. Daftar RW Jaringan LeleKita
        $dataRw = [
            [
                'nama' => 'RW 04 Sukamaju',
                'alamat' => 'Jl. Sukamaju No. 12, Tebet Timur, Jakarta Selatan',
                'latitude' => -6.2297,
                'longitude' => 106.8584,
                'kontak' => '081234567801 (Pak Budi)',
                'jam_pengambilan' => '08:00 - 17:00 WIB',
                'deskripsi' => 'Kolam bioflok warga RW 04 Sukamaju dengan 6 kolam lele aktif berkualitas tinggi.',
                'admin_email' => 'admin.sukamaju@lelekita.id',
                'admin_name' => 'Budi Santoso (Admin RW 04)',
            ],
            [
                'nama' => 'RW 07 Mekarjaya',
                'alamat' => 'Jl. Mekar Indah No. 45, Pancoran, Jakarta Selatan',
                'latitude' => -6.2443,
                'longitude' => 106.8488,
                'kontak' => '081234567802 (Pak Hendra)',
                'jam_pengambilan' => '07:30 - 16:30 WIB',
                'deskripsi' => 'Budidaya lele terpadu kelompok tani RW 07, air mengalir jernih dan pakan organik terpilih.',
                'admin_email' => 'admin.mekarjaya@lelekita.id',
                'admin_name' => 'Hendra Setiawan (Admin RW 07)',
            ],
            [
                'nama' => 'RW 02 Cilandak Asri',
                'alamat' => 'Jl. Cilandak Barat No. 8, Cilandak, Jakarta Selatan',
                'latitude' => -6.2891,
                'longitude' => 106.8012,
                'kontak' => '081234567803 (Ibu Rini)',
                'jam_pengambilan' => '08:30 - 17:30 WIB',
                'deskripsi' => 'Kolam binaan kelurahan dengan fasilitas pembersihan dan penimbangan higienis.',
                'admin_email' => 'admin.cilandak@lelekita.id',
                'admin_name' => 'Rini Astuti (Admin RW 02)',
            ],
            [
                'nama' => 'RW 05 Menteng Jaya',
                'alamat' => 'Jl. Menteng Dalam No. 19, Tebet, Jakarta Selatan',
                'latitude' => -6.2215,
                'longitude' => 106.8421,
                'kontak' => '081234567804 (Pak Wahyu)',
                'jam_pengambilan' => '08:00 - 18:00 WIB',
                'deskripsi' => 'Kelompok budidaya lele perkotaan RW 05, panen harian siap konsumsi segar.',
                'admin_email' => 'admin.menteng@lelekita.id',
                'admin_name' => 'Wahyu Pratama (Admin RW 05)',
            ],
        ];

        $daftarRwCreated = [];

        foreach ($dataRw as $item) {
            $rw = Rw::firstOrCreate(
                ['nama' => $item['nama']],
                [
                    'alamat' => $item['alamat'],
                    'latitude' => $item['latitude'],
                    'longitude' => $item['longitude'],
                    'is_active' => true,
                    'kontak' => $item['kontak'],
                    'jam_pengambilan' => $item['jam_pengambilan'],
                    'deskripsi' => $item['deskripsi'],
                ]
            );

            // Buat admin untuk RW ini
            User::firstOrCreate(
                ['email' => $item['admin_email']],
                [
                    'name' => $item['admin_name'],
                    'password' => Hash::make('password'),
                    'role' => UserRole::Admin,
                    'rw_id' => $rw->id,
                    'latitude' => $item['latitude'],
                    'longitude' => $item['longitude'],
                    'alamat' => $item['alamat'],
                    'no_hp' => '0812'.rand(10000000, 99999999),
                ]
            );

            $daftarRwCreated[] = $rw;
        }

        // 3. Akun Pembeli Demo
        User::firstOrCreate(
            ['email' => 'user@lelekita.id'],
            [
                'name' => 'Ahmad Pembeli',
                'password' => Hash::make('password'),
                'role' => UserRole::User,
                'latitude' => -6.2285,
                'longitude' => 106.8520,
                'alamat' => 'Jl. Tebet Barat Dalam Raya No. 25, Tebet, Jakarta Selatan',
                'no_hp' => '081299887766',
            ]
        );

        // 4. Produk Lele Segar
        $dataProduk = [
            [
                'nama' => 'Lele Konsumsi Segar',
                'slug' => 'lele-konsumsi-segar',
                'deskripsi' => 'Lele hidup segar ukuran 7-8 ekor per kilogram. Daging kenyal, tidak berbau tanah, kaya protein dan omega-3.',
                'harga' => 28000,
                'satuan' => 'kg',
                'kg_per_unit' => 1.0,
                'label' => 'Paling laris',
                'gambar' => '/images/lele-konsumsi.jpg',
            ],
            [
                'nama' => 'Paket Lele Keluarga',
                'slug' => 'paket-lele-keluarga',
                'deskripsi' => 'Paket hemat 3 kg lele hidup segar cocok untuk santap bersama keluarga besar atau persediaan mingguan.',
                'harga' => 78000,
                'satuan' => 'paket (3 kg)',
                'kg_per_unit' => 3.0,
                'label' => 'Hemat 10%',
                'gambar' => '/images/lele-paket-keluarga.jpg',
            ],
            [
                'nama' => 'Lele Bersih Siap Masak',
                'slug' => 'lele-bersih-siap-masak',
                'deskripsi' => 'Lele segar yang sudah dibersihkan dari isi perut dan insang, dimarinasi jeruk nipis & garam, siap digoreng atau dibakar.',
                'harga' => 34000,
                'satuan' => 'kg',
                'kg_per_unit' => 1.0,
                'label' => 'Siap masak',
                'gambar' => '/images/lele-bersih.jpg',
            ],
        ];

        $daftarProdukCreated = [];

        foreach ($dataProduk as $item) {
            $produk = Product::firstOrCreate(
                ['slug' => $item['slug']],
                [
                    'nama' => $item['nama'],
                    'deskripsi' => $item['deskripsi'],
                    'harga' => $item['harga'],
                    'satuan' => $item['satuan'],
                    'kg_per_unit' => $item['kg_per_unit'],
                    'label' => $item['label'],
                    'gambar' => $item['gambar'],
                    'is_active' => true,
                ]
            );
            $daftarProdukCreated[] = $produk;
        }

        // 5. Inisialisasi Stok Tiap RW dengan data opname awal
        $stokAwalMapping = [
            // RW 04 Sukamaju
            0 => [120.0, 150.0, 80.0],
            // RW 07 Mekarjaya
            1 => [90.0, 110.0, 60.0],
            // RW 02 Cilandak
            2 => [100.0, 90.0, 70.0],
            // RW 05 Menteng
            3 => [130.0, 140.0, 75.0],
        ];

        foreach ($daftarRwCreated as $indexRw => $rw) {
            $adminUser = $rw->admins()->first() ?? $superadmin;

            foreach ($daftarProdukCreated as $indexProduk => $produk) {
                $stokKg = $stokAwalMapping[$indexRw][$indexProduk] ?? 100.0;

                $stokRw = RwStock::firstOrCreate(
                    ['rw_id' => $rw->id, 'product_id' => $produk->id],
                    [
                        'stok_kg' => $stokKg,
                        'stok_dipesan_kg' => 0.0,
                    ]
                );

                // Catat stock opname awal
                StockOpname::create([
                    'rw_id' => $rw->id,
                    'product_id' => $produk->id,
                    'stok_sistem' => 0.0,
                    'stok_fisik' => $stokKg,
                    'selisih' => $stokKg,
                    'catatan' => 'Pemasukan stok awal panen kolam RW',
                    'dilakukan_oleh' => $adminUser->id,
                    'tanggal' => now()->subDays(rand(1, 5)),
                ]);

                // Catat mutasi awal
                StockMovement::create([
                    'rw_id' => $rw->id,
                    'product_id' => $produk->id,
                    'jenis' => StockMovementType::Opname,
                    'jumlah' => $stokKg,
                    'catatan' => 'Stok awal panen kolam bioflok',
                    'dilakukan_oleh' => $adminUser->id,
                ]);
            }
        }
    }
}
