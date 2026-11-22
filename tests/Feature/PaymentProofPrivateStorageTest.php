<?php

namespace Tests\Feature;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Rw;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentProofPrivateStorageTest extends TestCase
{
    use RefreshDatabase;

    protected User $pembeli;

    protected User $pembeliLain;

    protected User $adminRw;

    protected User $adminRwLain;

    protected User $superadmin;

    protected Rw $rw;

    protected Rw $rwLain;

    protected Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        Storage::fake('public');

        $this->rw = Rw::create([
            'nama' => 'RW 01 Pengelola',
            'alamat' => 'Jl. RW 01 No. 5',
            'latitude' => -6.9922,
            'longitude' => 110.3792,
            'is_active' => true,
            'kontak' => '081234567890',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);

        $this->rwLain = Rw::create([
            'nama' => 'RW 02 Lain',
            'alamat' => 'Jl. RW 02 No. 10',
            'latitude' => -6.9950,
            'longitude' => 110.3800,
            'is_active' => true,
            'kontak' => '081987654321',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
        ]);

        $this->pembeli = User::factory()->create([
            'role' => UserRole::User,
        ]);

        $this->pembeliLain = User::factory()->create([
            'role' => UserRole::User,
        ]);

        $this->adminRw = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rw->id,
        ]);

        $this->adminRwLain = User::factory()->create([
            'role' => UserRole::Admin,
            'rw_id' => $this->rwLain->id,
        ]);

        $this->superadmin = User::factory()->create([
            'role' => UserRole::Superadmin,
        ]);

        $this->order = Order::create([
            'user_id' => $this->pembeli->id,
            'kode_pesanan' => 'ORD-TEST-001',
            'status' => OrderStatus::MenungguPembayaran,
            'total_harga' => 50000,
            'alamat_snapshot' => 'Alamat Pembeli',
            'latitude' => -6.9920,
            'longitude' => 110.3790,
        ]);

        $produk = Product::create([
            'nama' => 'Lele Segar',
            'slug' => 'lele-segar',
            'harga' => 25000,
            'satuan' => 'kg',
            'kg_per_unit' => 1.0,
            'is_active' => true,
        ]);

        $item = OrderItem::create([
            'order_id' => $this->order->id,
            'product_id' => $produk->id,
            'qty' => 2,
            'harga_satuan' => 25000,
            'subtotal' => 50000,
            'total_kg' => 2.0,
        ]);

        OrderAllocation::create([
            'order_id' => $this->order->id,
            'order_item_id' => $item->id,
            'rw_id' => $this->rw->id,
            'status' => AllocationStatus::Direservasi,
            'jumlah_kg' => 2.0,
            'jarak_km' => 0.5,
        ]);
    }

    public function test_bukti_pembayaran_is_stored_in_private_local_disk_not_public(): void
    {
        $file = UploadedFile::fake()->create('bukti_transfer.jpg', 300, 'image/jpeg');

        $response = $this->actingAs($this->pembeli)
            ->post(route('user.orders.upload_bukti', $this->order->id), [
                'bukti_transfer' => $file,
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $payment = Payment::where('order_id', $this->order->id)->first();
        $this->assertNotNull($payment);
        $this->assertNotNull($payment->bukti_transfer);

        // Pastikan tersimpan pada disk private 'local' (storage/app/private)
        Storage::disk('local')->assertExists($payment->bukti_transfer);

        // Pastikan TIDAK tersimpan pada disk 'public' (public/storage)
        Storage::disk('public')->assertMissing($payment->bukti_transfer);
    }

    public function test_admin_rw_terkait_can_view_bukti_pembayaran(): void
    {
        $file = UploadedFile::fake()->create('struk_atm.png', 200, 'image/png');
        $path = $file->store('bukti_transfer', 'local');

        $payment = Payment::create([
            'order_id' => $this->order->id,
            'rw_id' => $this->rw->id,
            'midtrans_order_id' => 'PAY-TEST-001',
            'metode' => 'TRANSFER',
            'gross_amount' => 50000,
            'status' => PaymentStatus::MenungguKonfirmasi,
            'bukti_transfer' => $path,
        ]);

        $url = route('payments.bukti', [
            'payment' => $payment->id,
            'filename' => basename($path),
        ]);

        $response = $this->actingAs($this->adminRw)->get($url);

        $response->assertOk();
    }

    public function test_superadmin_can_view_bukti_pembayaran(): void
    {
        $file = UploadedFile::fake()->create('struk_atm.png', 200, 'image/png');
        $path = $file->store('bukti_transfer', 'local');

        $payment = Payment::create([
            'order_id' => $this->order->id,
            'rw_id' => $this->rw->id,
            'midtrans_order_id' => 'PAY-TEST-002',
            'metode' => 'TRANSFER',
            'gross_amount' => 50000,
            'status' => PaymentStatus::MenungguKonfirmasi,
            'bukti_transfer' => $path,
        ]);

        $url = route('payments.bukti', [
            'payment' => $payment->id,
            'filename' => basename($path),
        ]);

        $response = $this->actingAs($this->superadmin)->get($url);

        $response->assertOk();
    }

    public function test_owner_pembeli_can_view_their_own_bukti_pembayaran(): void
    {
        $file = UploadedFile::fake()->create('struk_atm.png', 200, 'image/png');
        $path = $file->store('bukti_transfer', 'local');

        $payment = Payment::create([
            'order_id' => $this->order->id,
            'rw_id' => $this->rw->id,
            'midtrans_order_id' => 'PAY-TEST-003',
            'metode' => 'TRANSFER',
            'gross_amount' => 50000,
            'status' => PaymentStatus::MenungguKonfirmasi,
            'bukti_transfer' => $path,
        ]);

        $url = route('payments.bukti', [
            'payment' => $payment->id,
            'filename' => basename($path),
        ]);

        $response = $this->actingAs($this->pembeli)->get($url);

        $response->assertOk();
    }

    public function test_admin_other_rw_cannot_view_bukti_pembayaran(): void
    {
        $file = UploadedFile::fake()->create('struk_atm.png', 200, 'image/png');
        $path = $file->store('bukti_transfer', 'local');

        $payment = Payment::create([
            'order_id' => $this->order->id,
            'rw_id' => $this->rw->id,
            'midtrans_order_id' => 'PAY-TEST-004',
            'metode' => 'TRANSFER',
            'gross_amount' => 50000,
            'status' => PaymentStatus::MenungguKonfirmasi,
            'bukti_transfer' => $path,
        ]);

        $url = route('payments.bukti', [
            'payment' => $payment->id,
            'filename' => basename($path),
        ]);

        $response = $this->actingAs($this->adminRwLain)->get($url);

        $response->assertForbidden();
    }

    public function test_other_pembeli_cannot_view_bukti_pembayaran(): void
    {
        $file = UploadedFile::fake()->create('struk_atm.png', 200, 'image/png');
        $path = $file->store('bukti_transfer', 'local');

        $payment = Payment::create([
            'order_id' => $this->order->id,
            'rw_id' => $this->rw->id,
            'midtrans_order_id' => 'PAY-TEST-005',
            'metode' => 'TRANSFER',
            'gross_amount' => 50000,
            'status' => PaymentStatus::MenungguKonfirmasi,
            'bukti_transfer' => $path,
        ]);

        $url = route('payments.bukti', [
            'payment' => $payment->id,
            'filename' => basename($path),
        ]);

        $response = $this->actingAs($this->pembeliLain)->get($url);

        $response->assertForbidden();
    }

    public function test_guest_cannot_view_bukti_pembayaran(): void
    {
        $file = UploadedFile::fake()->create('struk_atm.png', 200, 'image/png');
        $path = $file->store('bukti_transfer', 'local');

        $payment = Payment::create([
            'order_id' => $this->order->id,
            'rw_id' => $this->rw->id,
            'midtrans_order_id' => 'PAY-TEST-006',
            'metode' => 'TRANSFER',
            'gross_amount' => 50000,
            'status' => PaymentStatus::MenungguKonfirmasi,
            'bukti_transfer' => $path,
        ]);

        $url = route('payments.bukti', [
            'payment' => $payment->id,
            'filename' => basename($path),
        ]);

        $response = $this->get($url);

        $response->assertRedirect(route('login'));
    }
}
