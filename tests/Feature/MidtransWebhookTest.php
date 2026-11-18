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
use App\Models\RwStock;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MidtransWebhookTest extends TestCase
{
    use RefreshDatabase;

    protected Order $order;

    protected Payment $payment;

    protected RwStock $stokRw;

    protected function setUp(): void
    {
        parent::setUp();

        $user = User::factory()->create(['role' => UserRole::User]);

        $rw = Rw::create([
            'nama' => 'RW 01 Test',
            'alamat' => 'Alamat test',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'is_active' => true,
        ]);

        $produk = Product::create([
            'nama' => 'Lele Test',
            'slug' => 'lele-test',
            'harga' => 25000,
            'satuan' => 'kg',
            'kg_per_unit' => 1.0,
            'is_active' => true,
        ]);

        $this->stokRw = RwStock::create([
            'rw_id' => $rw->id,
            'product_id' => $produk->id,
            'stok_kg' => 50.0,
            'stok_dipesan_kg' => 5.0,
        ]);

        $this->order = Order::create([
            'user_id' => $user->id,
            'kode_pesanan' => 'LK-TEST-WEBHOOK',
            'latitude' => -6.2,
            'longitude' => 106.8,
            'alamat_snapshot' => 'Alamat test',
            'total_harga' => 125000,
            'status' => OrderStatus::MenungguPembayaran,
        ]);

        $orderItem = OrderItem::create([
            'order_id' => $this->order->id,
            'product_id' => $produk->id,
            'qty' => 5,
            'harga_satuan' => 25000,
            'subtotal' => 125000,
            'total_kg' => 5.0,
        ]);

        OrderAllocation::create([
            'order_id' => $this->order->id,
            'order_item_id' => $orderItem->id,
            'rw_id' => $rw->id,
            'jumlah_kg' => 5.0,
            'jarak_km' => 1.0,
            'status' => AllocationStatus::Direservasi,
        ]);

        $this->payment = Payment::create([
            'order_id' => $this->order->id,
            'midtrans_order_id' => 'MID-LK-TEST-WEBHOOK-12345',
            'gross_amount' => 125000,
            'status' => PaymentStatus::Pending,
        ]);
    }

    public function test_webhook_menolak_signature_yang_salah(): void
    {
        $payload = [
            'order_id' => $this->payment->midtrans_order_id,
            'status_code' => '200',
            'gross_amount' => '125000',
            'signature_key' => 'signature_yang_palsu_dan_salah',
            'transaction_status' => 'settlement',
        ];

        $response = $this->postJson(route('midtrans.webhook'), $payload);
        $response->assertStatus(400);

        $this->payment->refresh();
        $this->assertEquals(PaymentStatus::Pending, $this->payment->status);
    }

    public function test_webhook_settlement_mengubah_status_order_menjadi_dibayar(): void
    {
        $serverKey = config('midtrans.server_key');
        $validSignature = hash('sha512', $this->payment->midtrans_order_id.'200'.'125000'.$serverKey);

        $payload = [
            'order_id' => $this->payment->midtrans_order_id,
            'status_code' => '200',
            'gross_amount' => '125000',
            'signature_key' => $validSignature,
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
        ];

        $response = $this->postJson(route('midtrans.webhook'), $payload);
        $response->assertOk();

        $this->payment->refresh();
        $this->order->refresh();

        $this->assertEquals(PaymentStatus::Settlement, $this->payment->status);
        $this->assertEquals('qris', $this->payment->metode);
        $this->assertNotNull($this->payment->paid_at);
        $this->assertEquals(OrderStatus::Dibayar, $this->order->status);
    }

    public function test_webhook_expire_merilis_reservasi_stok(): void
    {
        $serverKey = config('midtrans.server_key');
        $validSignature = hash('sha512', $this->payment->midtrans_order_id.'202'.'125000'.$serverKey);

        $payload = [
            'order_id' => $this->payment->midtrans_order_id,
            'status_code' => '202',
            'gross_amount' => '125000',
            'signature_key' => $validSignature,
            'transaction_status' => 'expire',
        ];

        $response = $this->postJson(route('midtrans.webhook'), $payload);
        $response->assertOk();

        $this->order->refresh();
        $this->stokRw->refresh();

        $this->assertEquals(OrderStatus::Kedaluwarsa, $this->order->status);
        $this->assertEquals(0.0, $this->stokRw->stok_dipesan_kg);
    }
}
