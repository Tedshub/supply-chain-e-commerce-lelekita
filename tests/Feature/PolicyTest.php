<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Rw;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PolicyTest extends TestCase
{
    use RefreshDatabase;

    protected User $user1;

    protected User $user2;

    protected User $adminRw1;

    protected User $adminRw2;

    protected User $superadmin;

    protected Rw $rw1;

    protected Rw $rw2;

    protected Order $orderUser1;

    protected function setUp(): void
    {
        parent::setUp();

        $this->rw1 = Rw::create([
            'nama' => 'RW 01',
            'alamat' => 'Alamat RW 01',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'is_active' => true,
        ]);

        $this->rw2 = Rw::create([
            'nama' => 'RW 02',
            'alamat' => 'Alamat RW 02',
            'latitude' => -6.3,
            'longitude' => 106.9,
            'is_active' => true,
        ]);

        $this->user1 = User::factory()->create(['role' => UserRole::User]);
        $this->user2 = User::factory()->create(['role' => UserRole::User]);

        $this->adminRw1 = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rw1->id,
        ]);

        $this->adminRw2 = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rw2->id,
        ]);

        $this->superadmin = User::factory()->create([
            'role' => UserRole::Superadmin,
        ]);

        $produk = Product::create([
            'nama' => 'Lele Test',
            'slug' => 'lele-test',
            'harga' => 20000,
            'satuan' => 'kg',
            'kg_per_unit' => 1.0,
            'is_active' => true,
        ]);

        $this->orderUser1 = Order::create([
            'user_id' => $this->user1->id,
            'kode_pesanan' => 'LK-USER1',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'alamat_snapshot' => 'Alamat user 1',
            'total_harga' => 20000,
            'status' => OrderStatus::MenungguPembayaran,
        ]);

        $item = OrderItem::create([
            'order_id' => $this->orderUser1->id,
            'product_id' => $produk->id,
            'qty' => 1,
            'harga_satuan' => 20000,
            'subtotal' => 20000,
            'total_kg' => 1.0,
        ]);

        OrderAllocation::create([
            'order_id' => $this->orderUser1->id,
            'order_item_id' => $item->id,
            'rw_id' => $this->rw1->id,
            'jumlah_kg' => 1.0,
            'jarak_km' => 0.5,
        ]);
    }

    public function test_user_tidak_bisa_melihat_pesanan_user_lain(): void
    {
        // User 2 mencoba melihat pesanan User 1 -> 403 Forbidden
        $response = $this->actingAs($this->user2)->get(route('user.orders.show', $this->orderUser1->id));
        $response->assertForbidden();

        // User 1 bisa melihat pesanannya sendiri -> 200 OK
        $responseOwner = $this->actingAs($this->user1)->get(route('user.orders.show', $this->orderUser1->id));
        $responseOwner->assertOk();
    }

    public function test_admin_rw_tidak_bisa_mengubah_data_rw_lain(): void
    {
        // Admin RW 1 mencoba update data RW 2 -> Forbidden
        $response = $this->actingAs($this->adminRw1)->put(route('superadmin.rw.update', $this->rw2->id), [
            'nama' => 'Hacked RW',
            'alamat' => 'Hacked Address',
            'latitude' => -6.3,
            'longitude' => 106.9,
            'kontak' => '08000',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);
        $response->assertForbidden();
    }

    public function test_superadmin_dapat_melihat_pesanan_dan_kelola_rw(): void
    {
        $response = $this->actingAs($this->superadmin)->get(route('user.orders.show', $this->orderUser1->id));
        $response->assertOk();
    }
}
