<?php

namespace Tests\Feature;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\StockMovement;
use App\Models\User;
use App\Services\PengalihanLokasiService;
use Exception;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PengalihanLokasiTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected User $adminRwAsal;

    protected User $adminRwLain;

    protected Product $produk;

    protected Rw $rwAsal;

    protected Rw $rwTujuan;

    protected Order $order;

    protected OrderAllocation $alokasi;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'role' => UserRole::User,
            'latitude' => -6.2290,
            'longitude' => 106.8580,
            'alamat' => 'Jl. Tebet No. 1',
        ]);

        $this->rwAsal = Rw::create([
            'nama' => 'RW 01 Asal',
            'alamat' => 'Jl. RW Asal No. 10',
            'latitude' => -6.2295,
            'longitude' => 106.8585,
            'is_active' => true,
            'kontak' => '0811111111',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);

        $this->rwTujuan = Rw::create([
            'nama' => 'RW 02 Tujuan',
            'alamat' => 'Jl. RW Tujuan No. 20',
            'latitude' => -6.2350,
            'longitude' => 106.8650,
            'is_active' => true,
            'kontak' => '0822222222',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);

        $this->adminRwAsal = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rwAsal->id,
        ]);

        $this->adminRwLain = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rwTujuan->id,
        ]);

        $this->produk = Product::create([
            'nama' => 'Lele Konsumsi',
            'slug' => 'lele-konsumsi',
            'harga' => 28000,
            'satuan' => 'kg',
            'kg_per_unit' => 1.0,
            'is_active' => true,
        ]);

        $this->order = Order::create([
            'user_id' => $this->user->id,
            'kode_pesanan' => 'LK-TEST-001',
            'latitude' => -6.2290,
            'longitude' => 106.8580,
            'alamat_snapshot' => 'Jl. Tebet No. 1',
            'total_harga' => 140000,
            'status' => OrderStatus::Dibayar,
        ]);

        $item = OrderItem::create([
            'order_id' => $this->order->id,
            'product_id' => $this->produk->id,
            'qty' => 5,
            'harga_satuan' => 28000,
            'subtotal' => 140000,
            'total_kg' => 5.0,
        ]);

        $this->alokasi = OrderAllocation::create([
            'order_id' => $this->order->id,
            'order_item_id' => $item->id,
            'rw_id' => $this->rwAsal->id,
            'jumlah_kg' => 5.0,
            'jarak_km' => 0.5,
            'status' => AllocationStatus::Direservasi,
            'dialokasikan_oleh' => 'sistem',
        ]);

        RwStock::create([
            'rw_id' => $this->rwAsal->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 20.0,
            'stok_dipesan_kg' => 5.0,
        ]);
    }

    public function test_pergeseran_lokasi_berhasil_saat_stok_tujuan_cukup(): void
    {
        RwStock::create([
            'rw_id' => $this->rwTujuan->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 30.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var PengalihanLokasiService $service */
        $service = app(PengalihanLokasiService::class);

        $alokasiUpdated = $service->geser(
            $this->alokasi,
            $this->rwTujuan,
            'Kolam sedang dibersihkan, dialihkan ke kolam sebelah',
            $this->adminRwAsal
        );

        $this->assertEquals($this->rwTujuan->id, $alokasiUpdated->rw_id);
        $this->assertEquals($this->rwAsal->id, $alokasiUpdated->dialihkan_dari_rw_id);

        // Stok asal berkurang reservasi
        $stokAsal = RwStock::where('rw_id', $this->rwAsal->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(0.0, $stokAsal->stok_dipesan_kg);

        // Stok tujuan bertambah reservasi
        $stokTujuan = RwStock::where('rw_id', $this->rwTujuan->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(5.0, $stokTujuan->stok_dipesan_kg);

        // Catatan di pickup_logs
        $this->assertDatabaseHas('pickup_logs', [
            'order_allocation_id' => $this->alokasi->id,
            'dari_rw_id' => $this->rwAsal->id,
            'ke_rw_id' => $this->rwTujuan->id,
            'alasan' => 'Kolam sedang dibersihkan, dialihkan ke kolam sebelah',
            'dilakukan_oleh' => $this->adminRwAsal->id,
        ]);

        // Mutasi tercatat
        $this->assertEquals(2, StockMovement::where('referensi_id', $this->alokasi->id)->count());

        // Notifikasi terkirim ke user
        $this->assertEquals(1, $this->user->notifications()->count());
    }

    public function test_pergeseran_gagal_jika_stok_tujuan_tidak_mencukupi(): void
    {
        // RW tujuan hanya punya stok tersedia 2 kg, padahal alokasi 5 kg
        RwStock::create([
            'rw_id' => $this->rwTujuan->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 2.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var PengalihanLokasiService $service */
        $service = app(PengalihanLokasiService::class);

        $this->expectException(Exception::class);
        $this->expectExceptionMessage('tidak mencukupi');

        $service->geser(
            $this->alokasi,
            $this->rwTujuan,
            'Pengalihan darurat',
            $this->adminRwAsal
        );
    }

    public function test_pergeseran_gagal_jika_dilakukan_oleh_admin_rw_bukan_pemilik(): void
    {
        RwStock::create([
            'rw_id' => $this->rwTujuan->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 50.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var PengalihanLokasiService $service */
        $service = app(PengalihanLokasiService::class);

        $this->expectException(Exception::class);
        $this->expectExceptionMessage('tidak memiliki hak akses');

        // Admin RW Lain mencoba menggeser alokasi RW Asal
        $service->geser(
            $this->alokasi,
            $this->rwTujuan,
            'Coba geser',
            $this->adminRwLain
        );
    }
}
