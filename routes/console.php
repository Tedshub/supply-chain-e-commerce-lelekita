<?php

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Services\AlokasiStokService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('lelekita:rilis-kedaluwarsa', function (AlokasiStokService $alokasiService) {
    $pesananKedaluwarsa = Order::where('status', OrderStatus::MenungguPembayaran)
        ->where('expired_at', '<=', now())
        ->get();

    $total = $pesananKedaluwarsa->count();
    $this->info("Menemukan {$total} pesanan yang telah melewati batas waktu pembayaran.");

    foreach ($pesananKedaluwarsa as $order) {
        $order->markAsKedaluwarsa();
        $alokasiService->rilisReservasi($order, 'Otomatis oleh scheduler (melewati batas waktu)');
        $this->line("Pesanan {$order->kode_pesanan} berhasil ditandai kedaluwarsa & reservasi stok dirilis.");
    }

    $this->info('Selesai memproses pesanan kedaluwarsa.');
})->purpose('Melepaskan reservasi stok untuk pesanan yang melewati masa berlaku pembayaran.');

Schedule::command('lelekita:rilis-kedaluwarsa')->everyFifteenMinutes();
