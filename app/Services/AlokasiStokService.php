<?php

namespace App\Services;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\StockMovementType;
use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\StockMovement;
use App\Models\User;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AlokasiStokService
{
    public function __construct(
        protected HitungJarakService $hitungJarakService
    ) {}

    /**
     * Memproses alokasi stok dan membuat pesanan baru.
     *
     * @param  array<int, array{product_id: int, qty: int, rw_id?: int}>  $itemsInput
     *
     * @throws Exception
     */
    public function alokasikan(
        User $user,
        array $itemsInput,
        float $userLat,
        float $userLon,
        string $alamatSnapshot,
        ?string $catatan = null,
        ?int $targetRwId = null
    ): Order {
        if (empty($itemsInput)) {
            throw new Exception('Keranjang belanja kosong.');
        }

        return DB::transaction(function () use ($user, $itemsInput, $userLat, $userLon, $alamatSnapshot, $catatan, $targetRwId) {
            // Ambil seluruh RW aktif atau RW spesifik jika ditentukan
            if ($targetRwId) {
                $targetRw = Rw::where('id', $targetRwId)->where('is_active', true)->first();
                if (! $targetRw) {
                    throw new Exception("RW penyedia dengan ID {$targetRwId} tidak ditemukan atau tidak aktif.");
                }
                $targetRw->jarak_km = $this->hitungJarakService->hitung($userLat, $userLon, (float) $targetRw->latitude, (float) $targetRw->longitude);
                $daftarRw = collect([$targetRw]);
            } else {
                $daftarRw = $this->hitungJarakService->getRwTerdekat($userLat, $userLon);
            }

            if ($daftarRw->isEmpty()) {
                throw new Exception('Maaf, saat ini belum ada RW aktif dalam jangkauan lokasi Anda.');
            }

            // Validasi produk dan hitung total harga serta kebutuhan berat (kg)
            $produkIds = array_column($itemsInput, 'product_id');
            $daftarProduk = Product::whereIn('id', $produkIds)->where('is_active', true)->get()->keyBy('id');

            $dataItemPesanan = [];
            $totalHarga = 0;

            foreach ($itemsInput as $input) {
                $idProduk = (int) $input['product_id'];
                $jumlahBeli = (int) $input['qty'];

                if ($jumlahBeli <= 0) {
                    continue;
                }

                if (! isset($daftarProduk[$idProduk])) {
                    throw new Exception("Produk dengan ID {$idProduk} tidak ditemukan atau tidak aktif.");
                }

                $produk = $daftarProduk[$idProduk];
                $kebutuhanKg = round($jumlahBeli * $produk->kg_per_unit, 2);
                $subtotal = $jumlahBeli * $produk->harga;
                $totalHarga += $subtotal;

                $dataItemPesanan[] = [
                    'product' => $produk,
                    'qty' => $jumlahBeli,
                    'harga_satuan' => $produk->harga,
                    'subtotal' => $subtotal,
                    'total_kg' => $kebutuhanKg,
                ];
            }

            if (empty($dataItemPesanan)) {
                throw new Exception('Tidak ada item valid untuk diproses.');
            }

            // Buat order terlebih dahulu
            $kodePesanan = 'LK-'.date('Ymd').'-'.strtoupper(Str::random(5));
            $jamKedaluwarsa = (int) config('lelekita.jam_kedaluwarsa', 24);

            $order = Order::create([
                'user_id' => $user->id,
                'kode_pesanan' => $kodePesanan,
                'latitude' => $userLat,
                'longitude' => $userLon,
                'alamat_snapshot' => $alamatSnapshot,
                'total_harga' => $totalHarga,
                'status' => OrderStatus::MenungguPembayaran,
                'catatan' => $catatan,
                'expired_at' => Carbon::now()->addHours($jamKedaluwarsa),
            ]);

            // Untuk setiap item pesanan, lakukan pemenuhan dari RW dengan lockForUpdate
            foreach ($dataItemPesanan as $itemData) {
                /** @var Product $produk */
                $produk = $itemData['product'];
                $sisaKebutuhanKg = (float) $itemData['total_kg'];

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $produk->id,
                    'qty' => $itemData['qty'],
                    'harga_satuan' => $itemData['harga_satuan'],
                    'subtotal' => $itemData['subtotal'],
                    'total_kg' => $itemData['total_kg'],
                ]);

                // Telusuri RW
                foreach ($daftarRw as $rw) {
                    if ($sisaKebutuhanKg <= 0.0001) {
                        break;
                    }

                    // Lock row rw_stocks untuk mencegah race condition
                    $stokRw = RwStock::where('rw_id', $rw->id)
                        ->where('product_id', $produk->id)
                        ->lockForUpdate()
                        ->first();

                    if (! $stokRw) {
                        continue;
                    }

                    $stokTersedia = round($stokRw->stok_kg - $stokRw->stok_dipesan_kg, 2);

                    if ($stokTersedia <= 0) {
                        continue;
                    }

                    // Hitung jumlah yang diambil dari RW ini
                    $jumlahDiambil = min($sisaKebutuhanKg, $stokTersedia);

                    // Reservasi stok pada RW ini
                    $stokRw->stok_dipesan_kg = round($stokRw->stok_dipesan_kg + $jumlahDiambil, 2);
                    $stokRw->save();

                    // Catat mutasi stok reservasi
                    StockMovement::create([
                        'rw_id' => $rw->id,
                        'product_id' => $produk->id,
                        'jenis' => StockMovementType::Reservasi,
                        'jumlah' => $jumlahDiambil,
                        'referensi_type' => Order::class,
                        'referensi_id' => $order->id,
                        'catatan' => "Reservasi pesanan {$order->kode_pesanan}",
                        'dilakukan_oleh' => $user->id,
                    ]);

                    // Catat alokasi pesanan
                    OrderAllocation::create([
                        'order_id' => $order->id,
                        'order_item_id' => $orderItem->id,
                        'rw_id' => $rw->id,
                        'jumlah_kg' => $jumlahDiambil,
                        'jarak_km' => $rw->jarak_km ?? 0.0,
                        'status' => AllocationStatus::Direservasi,
                        'dialokasikan_oleh' => 'sistem',
                    ]);

                    $sisaKebutuhanKg = round($sisaKebutuhanKg - $jumlahDiambil, 2);
                }

                // Jika stok masih kurang, batalkan transaksi
                if ($sisaKebutuhanKg > 0.0001) {
                    $namaRw = $targetRwId ? 'RW terkait' : 'seluruh kolam RW aktif';
                    throw new Exception("Stok untuk produk {$produk->nama} di {$namaRw} tidak mencukupi untuk memenuhi pesanan (kekurangan {$sisaKebutuhanKg} kg). Silakan kurangi jumlah pesanan.");
                }
            }

            return $order->load(['items.product', 'allocations.rw']);
        });
    }

    /**
     * Melepaskan reservasi stok untuk pesanan yang kedaluwarsa atau dibatalkan.
     */
    public function rilisReservasi(Order $order, string $alasan = 'Pesanan kedaluwarsa/dibatalkan'): void
    {
        DB::transaction(function () use ($order, $alasan) {
            $order->loadMissing('allocations.orderItem');

            foreach ($order->allocations as $alokasi) {
                if ($alokasi->status === AllocationStatus::Direservasi) {
                    $stokRw = RwStock::where('rw_id', $alokasi->rw_id)
                        ->where('product_id', $alokasi->orderItem->product_id)
                        ->lockForUpdate()
                        ->first();

                    if ($stokRw) {
                        $stokRw->stok_dipesan_kg = max(0.0, round($stokRw->stok_dipesan_kg - $alokasi->jumlah_kg, 2));
                        $stokRw->save();

                        StockMovement::create([
                            'rw_id' => $alokasi->rw_id,
                            'product_id' => $alokasi->orderItem->product_id,
                            'jenis' => StockMovementType::Rilis,
                            'jumlah' => $alokasi->jumlah_kg,
                            'referensi_type' => Order::class,
                            'referensi_id' => $order->id,
                            'catatan' => "Rilis reservasi: {$alasan} (Pesanan {$order->kode_pesanan})",
                            'dilakukan_oleh' => $order->user_id,
                        ]);
                    }

                    $alokasi->update(['status' => AllocationStatus::Dirilis]);
                }
            }
        });
    }
}
