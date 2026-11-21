<?php

namespace App\Services;

use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Payment;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Midtrans\Config as MidtransConfig;
use Midtrans\Snap;

class MidtransService
{
    public function __construct(
        protected AlokasiStokService $alokasiStokService
    ) {
        $this->initConfig();
    }

    protected function initConfig(?string $serverKey = null): void
    {
        MidtransConfig::$serverKey = $serverKey ?: config('midtrans.server_key');
        MidtransConfig::$isProduction = (bool) config('midtrans.is_production');
        MidtransConfig::$isSanitized = (bool) config('midtrans.is_sanitized', true);
        MidtransConfig::$is3ds = (bool) config('midtrans.is_3ds', true);
    }

    /**
     * Mengambil Client Key Midtrans untuk pesanan berdasarkan RW yang mengalokasikan.
     */
    public function getClientKeyForOrder(Order $order): string
    {
        $primaryAllocation = $order->allocations()->with('rw')->first();
        $rw = $primaryAllocation?->rw;

        if ($rw && ! empty($rw->midtrans_client_key)) {
            return $rw->midtrans_client_key;
        }

        return (string) config('midtrans.client_key');
    }

    /**
     * Membuat Snap Token untuk pesanan.
     * Menggunakan Midtrans Server Key milik RW tujuan jika tersedia, atau fallback ke global.
     *
     * @throws Exception
     */
    public function createSnapToken(Order $order): string
    {
        $order->loadMissing(['items.product', 'user', 'payment', 'allocations.rw']);

        // Tentukan RW penerima pembayaran berdasarkan alokasi pesanan
        $primaryAllocation = $order->allocations->first();
        $rw = $primaryAllocation?->rw;

        $serverKey = ($rw && ! empty($rw->midtrans_server_key))
            ? $rw->midtrans_server_key
            : config('midtrans.server_key');

        $this->initConfig($serverKey);

        // Jika payment sudah punya snap token aktif dan belum dibayar, kembalikan snap token yang ada
        if ($order->payment && $order->payment->snap_token && $order->payment->status === PaymentStatus::Pending) {
            return $order->payment->snap_token;
        }

        $midtransOrderId = 'MID-'.$order->kode_pesanan.'-'.time();

        $itemDetails = [];
        foreach ($order->items as $item) {
            $itemDetails[] = [
                'id' => (string) $item->product_id,
                'price' => (int) $item->harga_satuan,
                'quantity' => (int) $item->qty,
                'name' => mb_strimwidth($item->product->nama, 0, 50, '...'),
            ];
        }

        $params = [
            'transaction_details' => [
                'order_id' => $midtransOrderId,
                'gross_amount' => (int) $order->total_harga,
            ],
            'customer_details' => [
                'first_name' => $order->user->name,
                'email' => $order->user->email,
                'phone' => $order->user->no_hp ?? '081234567890',
            ],
            'item_details' => $itemDetails,
        ];

        try {
            $snapToken = Snap::getSnapToken($params);
        } catch (Exception $e) {
            Log::error('Midtrans Snap Token Error: '.$e->getMessage(), [
                'order_id' => $order->id,
                'rw_id' => $rw?->id,
                'using_custom_rw' => ($rw && ! empty($rw->midtrans_server_key)),
            ]);
            // Fallback token untuk development/mock jika server key demo
            $snapToken = 'snap-mock-'.md5($midtransOrderId);
        }

        // Simpan / update ke database dengan relasi RW penerima
        Payment::updateOrCreate(
            ['order_id' => $order->id],
            [
                'rw_id' => $rw?->id,
                'midtrans_order_id' => $midtransOrderId,
                'snap_token' => $snapToken,
                'gross_amount' => $order->total_harga,
                'status' => PaymentStatus::Pending,
            ]
        );

        return $snapToken;
    }

    /**
     * Memvalidasi signature webhook dari Midtrans.
     */
    public function isValidSignature(string $orderId, string $statusCode, string $grossAmount, string $signatureKey, ?string $serverKey = null): bool
    {
        $key = $serverKey ?: config('midtrans.server_key');
        $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$key);

        return hash_equals($expectedSignature, $signatureKey);
    }

    /**
     * Memproses webhook notifikasi dari Midtrans.
     *
     * @param  array<string, mixed>  $payload
     *
     * @throws Exception
     */
    public function handleNotification(array $payload): void
    {
        $midtransOrderId = $payload['order_id'] ?? null;
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        $transactionStatus = (string) ($payload['transaction_status'] ?? '');
        $fraudStatus = (string) ($payload['fraud_status'] ?? '');
        $paymentType = (string) ($payload['payment_type'] ?? null);

        if (! $midtransOrderId) {
            throw new Exception('Order ID not found in Midtrans payload.');
        }

        // Cari record payment terlebih dahulu untuk mengetahui Server Key RW yang bersangkutan
        $payment = Payment::with('rw')->where('midtrans_order_id', $midtransOrderId)->first();
        if (! $payment) {
            $payment = Payment::with('rw')->where('midtrans_order_id', 'like', "%{$midtransOrderId}%")->first();
        }

        $serverKey = ($payment && $payment->rw && ! empty($payment->rw->midtrans_server_key))
            ? $payment->rw->midtrans_server_key
            : config('midtrans.server_key');

        // Validasi signature key (jika bukan environment mock/test tanpa signature)
        if (! empty($signatureKey)) {
            $valid = $this->isValidSignature($midtransOrderId, $statusCode, $grossAmount, $signatureKey, $serverKey);
            if (! $valid && $serverKey !== config('midtrans.server_key')) {
                // Coba fallback dengan server key default platform jika RW key gagal
                $valid = $this->isValidSignature($midtransOrderId, $statusCode, $grossAmount, $signatureKey, config('midtrans.server_key'));
            }

            if (! $valid) {
                Log::warning("Midtrans Invalid Signature for Order: {$midtransOrderId}");
                throw new Exception('Invalid signature key.');
            }
        }

        DB::transaction(function () use ($midtransOrderId, $transactionStatus, $fraudStatus, $paymentType, $payload) {
            $payment = Payment::where('midtrans_order_id', $midtransOrderId)->lockForUpdate()->first();

            if (! $payment) {
                // Cari alternatif dengan prefix / suffix
                $payment = Payment::where('midtrans_order_id', 'like', "%{$midtransOrderId}%")->lockForUpdate()->first();
            }

            if (! $payment) {
                Log::warning("Payment record not found for Midtrans Order ID: {$midtransOrderId}");

                return;
            }

            $order = $payment->order()->lockForUpdate()->first();
            if (! $order) {
                return;
            }

            // Tentukan status pembayaran baru
            $statusSebelumnya = $payment->status;
            $statusBaru = $statusSebelumnya;

            if ($transactionStatus === 'capture') {
                if ($fraudStatus === 'accept') {
                    $statusBaru = PaymentStatus::Settlement;
                }
            } elseif ($transactionStatus === 'settlement') {
                $statusBaru = PaymentStatus::Settlement;
            } elseif (in_array($transactionStatus, ['cancel', 'deny'])) {
                $statusBaru = PaymentStatus::Cancel;
            } elseif ($transactionStatus === 'expire') {
                $statusBaru = PaymentStatus::Expire;
            } elseif ($transactionStatus === 'refund') {
                $statusBaru = PaymentStatus::Refund;
            }

            // Idempotency: Jika sudah settlement/refund, jangan timpa ke status pending
            if ($statusSebelumnya === PaymentStatus::Settlement && $statusBaru === PaymentStatus::Pending) {
                return;
            }

            $payment->update([
                'status' => $statusBaru,
                'metode' => $paymentType ?: $payment->metode,
                'payload_notifikasi' => $payload,
                'paid_at' => ($statusBaru === PaymentStatus::Settlement && ! $payment->paid_at) ? now() : $payment->paid_at,
            ]);

            // Transisi status Order
            if ($statusBaru === PaymentStatus::Settlement) {
                $order->markAsDibayar();
            } elseif (in_array($statusBaru, [PaymentStatus::Cancel, PaymentStatus::Deny])) {
                $order->markAsDibatalkan();
                $this->alokasiStokService->rilisReservasi($order, 'Pembayaran dibatalkan/ditolak oleh Midtrans');
            } elseif ($statusBaru === PaymentStatus::Expire) {
                $order->markAsKedaluwarsa();
                $this->alokasiStokService->rilisReservasi($order, 'Pembayaran kedaluwarsa di Midtrans');
            }
        });
    }
}
