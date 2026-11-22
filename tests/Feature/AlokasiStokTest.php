<?php

namespace Tests\Feature;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\User;
use App\Services\AlokasiStokService;
use Exception;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AlokasiStokTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected Product $produk;

    protected Rw $rwDekat;

    protected Rw $rwJauh;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'role' => UserRole::User,
            'latitude' => -6.2290,
            'longitude' => 106.8580,
            'alamat' => 'Jl. Tebet Raya No. 10',
        ]);

        $this->produk = Product::create([
            'nama' => 'Lele Konsumsi Segar',
            'slug' => 'lele-konsumsi-segar',
            'harga' => 28000,
            'satuan' => 'kg',
            'kg_per_unit' => 1.0,
            'is_active' => true,
        ]);

        // RW Dekat: jarak ~0.1 km
        $this->rwDekat = Rw::create([
            'nama' => 'RW 04 Sukamaju',
            'alamat' => 'Jl. Tebet No. 12',
            'latitude' => -6.2297,
            'longitude' => 106.8584,
            'is_active' => true,
            'kontak' => '081234567801',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);

        // RW Jauh: jarak ~4.0 km
        $this->rwJauh = Rw::create([
            'nama' => 'RW 07 Cilandak',
            'alamat' => 'Jl. Cilandak No. 45',
            'latitude' => -6.2891,
            'longitude' => 106.8012,
            'is_active' => true,
            'kontak' => '081234567802',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);
    }

    public function test_alokasi_memilih_rw_terdekat_jika_stok_cukup(): void
    {
        RwStock::create([
            'rw_id' => $this->rwDekat->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 50.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        RwStock::create([
            'rw_id' => $this->rwJauh->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 100.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var AlokasiStokService $service */
        $service = app(AlokasiStokService::class);

        $order = $service->alokasikan(
            $this->user,
            [['product_id' => $this->produk->id, 'qty' => 10]],
            $this->user->latitude,
            $this->user->longitude,
            $this->user->alamat
        );

        $this->assertEquals(OrderStatus::MenungguPembayaran, $order->status);
        $this->assertCount(1, $order->allocations);

        $alokasi = $order->allocations->first();
        $this->assertEquals($this->rwDekat->id, $alokasi->rw_id);
        $this->assertEquals(10.0, $alokasi->jumlah_kg);

        // Cek reservasi stok di RW dekat bertambah
        $stokDekat = RwStock::where('rw_id', $this->rwDekat->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(10.0, $stokDekat->stok_dipesan_kg);
        $this->assertEquals(40.0, $stokDekat->stok_tersedia);
    }

    public function test_alokasi_melimpah_ke_rw_berikutnya_saat_stok_rw_terdekat_kurang(): void
    {
        // RW Dekat hanya punya 6 kg
        RwStock::create([
            'rw_id' => $this->rwDekat->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 6.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        // RW Jauh punya 50 kg
        RwStock::create([
            'rw_id' => $this->rwJauh->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 50.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var AlokasiStokService $service */
        $service = app(AlokasiStokService::class);

        // Pesan 10 kg
        $order = $service->alokasikan(
            $this->user,
            [['product_id' => $this->produk->id, 'qty' => 10]],
            $this->user->latitude,
            $this->user->longitude,
            $this->user->alamat
        );

        // Harus terbagi ke 2 RW
        $this->assertCount(2, $order->allocations);

        $alokasi1 = $order->allocations->where('rw_id', $this->rwDekat->id)->first();
        $this->assertNotNull($alokasi1);
        $this->assertEquals(6.0, $alokasi1->jumlah_kg);

        $alokasi2 = $order->allocations->where('rw_id', $this->rwJauh->id)->first();
        $this->assertNotNull($alokasi2);
        $this->assertEquals(4.0, $alokasi2->jumlah_kg);

        // Cek reservasi stok di kedua RW
        $stokDekat = RwStock::where('rw_id', $this->rwDekat->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(6.0, $stokDekat->stok_dipesan_kg);

        $stokJauh = RwStock::where('rw_id', $this->rwJauh->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(4.0, $stokJauh->stok_dipesan_kg);
    }

    public function test_alokasi_menolak_jika_total_stok_seluruh_rw_tidak_cukup(): void
    {
        RwStock::create([
            'rw_id' => $this->rwDekat->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 3.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        RwStock::create([
            'rw_id' => $this->rwJauh->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 2.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var AlokasiStokService $service */
        $service = app(AlokasiStokService::class);

        $this->expectException(Exception::class);
        $this->expectExceptionMessage('tidak mencukupi untuk memenuhi pesanan');

        // Beli 10 kg padahal total hanya ada 5 kg
        $service->alokasikan(
            $this->user,
            [['product_id' => $this->produk->id, 'qty' => 10]],
            $this->user->latitude,
            $this->user->longitude,
            $this->user->alamat
        );
    }

    public function test_rilis_reservasi_mengembalikan_stok_dipesan(): void
    {
        RwStock::create([
            'rw_id' => $this->rwDekat->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 20.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var AlokasiStokService $service */
        $service = app(AlokasiStokService::class);

        $order = $service->alokasikan(
            $this->user,
            [['product_id' => $this->produk->id, 'qty' => 5]],
            $this->user->latitude,
            $this->user->longitude,
            $this->user->alamat
        );

        $stok = RwStock::where('rw_id', $this->rwDekat->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(5.0, $stok->stok_dipesan_kg);

        // Batalkan dan rilis
        $service->rilisReservasi($order, 'Testing cancel');

        $stok->refresh();
        $this->assertEquals(0.0, $stok->stok_dipesan_kg);
        $this->assertEquals(20.0, $stok->stok_tersedia);

        $alokasi = $order->allocations->first();
        $alokasi->refresh();
        $this->assertEquals(AllocationStatus::Dirilis, $alokasi->status);
    }

    public function test_dua_checkout_berurutan_tidak_membuat_stok_minus(): void
    {
        RwStock::create([
            'rw_id' => $this->rwDekat->id,
            'product_id' => $this->produk->id,
            'stok_kg' => 10.0,
            'stok_dipesan_kg' => 0.0,
        ]);

        /** @var AlokasiStokService $service */
        $service = app(AlokasiStokService::class);

        // Checkout 1: ambil 8 kg (sisa 2 kg)
        $order1 = $service->alokasikan(
            $this->user,
            [['product_id' => $this->produk->id, 'qty' => 8]],
            $this->user->latitude,
            $this->user->longitude,
            $this->user->alamat
        );

        $this->assertNotNull($order1);

        $stok = RwStock::where('rw_id', $this->rwDekat->id)->where('product_id', $this->produk->id)->first();
        $this->assertEquals(2.0, $stok->stok_tersedia);

        // Checkout 2: coba ambil 5 kg (padahal sisa hanya 2 kg) -> harus gagal, tidak boleh membuat stok minus
        $user2 = User::factory()->create([
            'role' => UserRole::User,
            'latitude' => -6.2290,
            'longitude' => 106.8580,
            'alamat' => 'Jl. Tebet No. 99',
        ]);

        $this->expectException(Exception::class);
        $this->expectExceptionMessage('tidak mencukupi untuk memenuhi pesanan');

        $service->alokasikan(
            $user2,
            [['product_id' => $this->produk->id, 'qty' => 5]],
            $user2->latitude,
            $user2->longitude,
            $user2->alamat
        );
    }
}
