<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Product;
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
        // 1. Akun Superadmin Pusat
        User::firstOrCreate(
            ['email' => 'superadmin@lelekita.id'],
            [
                'name' => 'Superadmin LeleKita',
                'password' => Hash::make('password'),
                'role' => UserRole::Superadmin,
                'no_hp' => '08110000001',
            ]
        );

        // 2. Akun Pembeli Demo Kelurahan Kembangarum
        User::firstOrCreate(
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

        // 3. Master Produk Lele Segar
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
            Product::firstOrCreate(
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
        }

        // 4. Jalankan Seeder Khusus RW & Admin Kelurahan Kembangarum, Semarang Barat
        $this->call(KembangarumRwSeeder::class);
    }
}
