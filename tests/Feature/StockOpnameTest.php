<?php

namespace Tests\Feature;

use App\Enums\StockMovementType;
use App\Enums\UserRole;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\User;
use App\Services\StockOpnameService;
use Exception;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StockOpnameTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminRw;

    protected User $userLain;

    protected Rw $rw;

    protected Product $produk;

    protected function setUp(): void
    {
        parent::setUp();

        $this->rw = Rw::create([
            'nama' => 'RW 03 Sumber Sehat',
            'alamat' => 'Jl. Kebon Sirih No. 5',
            'latitude' => -6.1800,
            'longitude' => 106.8300,
            'is_active' => true,
        ]);

        $this->adminRw = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rw->id,
        ]);

        $this->userLain = User::factory()->create([
            'role' => UserRole::User,
        ]);

        $this->produk = Product::create([
            'nama' => 'Lele Segar Super',
            'slug' => 'lele-segar-super',
            'harga' => 30000,
            'satuan' => 'kg',
            'kg_per_unit' => 1.0,
            'is_active' => true,
        ]);

        RwStock::create([
            'rw_id' => $this->rw->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 50.0,
            'stok_dipesan_kg' => 10.0,
        ]);
    }

    public function test_opname_berhasil_memperbarui_stok_dan_mencatat_mutasi(): void
    {
        /** @var StockOpnameService $service */
        $service = app(StockOpnameService::class);

        // Fisik ditimbang 55 kg (selisih +5 kg dari 50 kg)
        $opname = $service->simpanOpname(
            $this->rw,
            $this->produk,
            55.0,
            'Panen tambahan dari kolam bibit',
            $this->adminRw
        );

        $this->assertEquals(50.0, $opname->stok_sistem);
        $this->assertEquals(55.0, $opname->stok_fisik);
        $this->assertEquals(5.0, $opname->selisih);

        // Cek update di rw_stocks
        $stok = RwStock::where('rw_id', $this->rw->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(55.0, $stok->stok_kg);
        $this->assertEquals(45.0, $stok->stok_tersedia); // 55 - 10

        // Cek mutasi tercatat
        $this->assertDatabaseHas('stock_movements', [
            'rw_id' => $this->rw->id,
            'product_id' => $this->produk->id,
            'jenis' => StockMovementType::Opname,
            'jumlah' => 5.0,
        ]);
    }

    public function test_opname_gagal_jika_ada_selisih_tanpa_catatan(): void
    {
        /** @var StockOpnameService $service */
        $service = app(StockOpnameService::class);

        $this->expectException(Exception::class);
        $this->expectExceptionMessage('Catatan alasan selisih wajib diisi');

        // Selisih tanpa catatan
        $service->simpanOpname(
            $this->rw,
            $this->produk,
            40.0,
            '',
            $this->adminRw
        );
    }

    public function test_opname_peringatan_jika_stok_fisik_kurang_dari_stok_dipesan_tanpa_force(): void
    {
        /** @var StockOpnameService $service */
        $service = app(StockOpnameService::class);

        $this->expectException(Exception::class);
        $this->expectExceptionMessage('lebih kecil dari stok yang sedang di-reserve');

        // Stok dipesan 10 kg, input fisik 5 kg tanpa force
        $service->simpanOpname(
            $this->rw,
            $this->produk,
            5.0,
            'Kematian massal akibat suhu air',
            $this->adminRw,
            force: false
        );
    }
}
