<?php

namespace App\Services;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\StockMovementType;
use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\PickupLog;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\StockMovement;
use App\Models\User;
use App\Notifications\PengalihanLokasiNotification;
use Exception;
use Illuminate\Support\Facades\DB;

class PengalihanLokasiService
{
    public function __construct(
        protected HitungJarakService $hitungJarakService
    ) {}

    /**
     * Menggeser alokasi pengambilan lele dari satu RW ke RW lain.
     *
     * @throws Exception
     */
    public function geser(
        OrderAllocation $alokasi,
        Rw $rwTujuan,
        string $alasan,
        User $pelaku
    ): OrderAllocation {
        // 1. Cek hak akses pelaku
        if (! $pelaku->isSuperadmin() && (! $pelaku->isAdmin() || $pelaku->rw_id !== $alokasi->rw_id)) {
            throw new Exception('Anda tidak memiliki hak akses untuk menggeser alokasi dari RW ini.');
        }

        // 2. Cek status alokasi (tidak boleh sudah diambil atau dirilis)
        if (! $alokasi->canBeShifted()) {
            throw new Exception('Alokasi ini sudah selesai atau dibatalkan sehingga tidak dapat dialihkan lagi.');
        }

        // 3. Cek RW tujuan berbeda dengan RW asal
        if ($alokasi->rw_id === $rwTujuan->id) {
            throw new Exception('RW tujuan tidak boleh sama dengan RW asal pengambilan.');
        }

        // 4. Cek keaktifan RW tujuan
        if (! $rwTujuan->is_active) {
            throw new Exception('RW tujuan tidak aktif saat ini.');
        }

        // Alasan wajib diisi
        $alasanBersih = trim($alasan);
        if (empty($alasanBersih)) {
            throw new Exception('Alasan pengalihan lokasi wajib diisi.');
        }

        return DB::transaction(function () use ($alokasi, $rwTujuan, $alasanBersih, $pelaku) {
            $alokasi->loadMissing(['order.user', 'orderItem.product', 'rw']);
            $order = $alokasi->order;
            $rwAsal = $alokasi->rw;
            $productId = $alokasi->orderItem->product_id;
            $jumlahKg = $alokasi->jumlah_kg;

            // Kunci baris rw_stocks di RW asal dan RW tujuan (urutkan id untuk mencegah deadlock)
            $firstRwId = min($rwAsal->id, $rwTujuan->id);
            $secondRwId = max($rwAsal->id, $rwTujuan->id);

            $stokPertama = RwStock::where('rw_id', $firstRwId)->where('product_id', $productId)->lockForUpdate()->first();
            $stokKedua = RwStock::where('rw_id', $secondRwId)->where('product_id', $productId)->lockForUpdate()->first();

            $stokAsal = $rwAsal->id === $firstRwId ? $stokPertama : $stokKedua;
            $stokTujuan = $rwTujuan->id === $firstRwId ? $stokPertama : $stokKedua;

            if (! $stokTujuan) {
                // Buat baris stok jika belum ada di RW tujuan
                $stokTujuan = RwStock::create([
                    'rw_id' => $rwTujuan->id,
                    'product_id' => $productId,
                    'stok_kg' => 0.0,
                    'stok_dipesan_kg' => 0.0,
                ]);
            }

            // Validasi stok tersedia di RW tujuan >= jumlah yang digeser
            $stokTersediaTujuan = round($stokTujuan->stok_kg - $stokTujuan->stok_dipesan_kg, 2);
            if ($stokTersediaTujuan < $jumlahKg) {
                throw new Exception("Stok tersedia di {$rwTujuan->nama} tidak mencukupi (tersedia {$stokTersediaTujuan} kg, dibutuhkan {$jumlahKg} kg).");
            }

            // A. Rilis reservasi di RW asal
            if ($stokAsal) {
                $stokAsal->stok_dipesan_kg = max(0.0, round($stokAsal->stok_dipesan_kg - $jumlahKg, 2));
                $stokAsal->save();

                StockMovement::create([
                    'rw_id' => $rwAsal->id,
                    'product_id' => $productId,
                    'jenis' => StockMovementType::Transfer,
                    'jumlah' => -$jumlahKg,
                    'referensi_type' => OrderAllocation::class,
                    'referensi_id' => $alokasi->id,
                    'catatan' => "Dialihkan ke {$rwTujuan->nama}: {$alasanBersih}",
                    'dilakukan_oleh' => $pelaku->id,
                ]);
            }

            // B. Tambah reservasi di RW tujuan
            $stokTujuan->stok_dipesan_kg = round($stokTujuan->stok_dipesan_kg + $jumlahKg, 2);
            $stokTujuan->save();

            StockMovement::create([
                'rw_id' => $rwTujuan->id,
                'product_id' => $productId,
                'jenis' => StockMovementType::Transfer,
                'jumlah' => $jumlahKg,
                'referensi_type' => OrderAllocation::class,
                'referensi_id' => $alokasi->id,
                'catatan' => "Dialihkan dari {$rwAsal->nama}: {$alasanBersih}",
                'dilakukan_oleh' => $pelaku->id,
            ]);

            // C. Hitung jarak baru dari lokasi pesanan user ke RW tujuan
            $jarakBaru = $this->hitungJarakService->hitung(
                $order->latitude,
                $order->longitude,
                $rwTujuan->latitude,
                $rwTujuan->longitude
            );

            // D. Catat di pickup_logs
            PickupLog::create([
                'order_allocation_id' => $alokasi->id,
                'dari_rw_id' => $rwAsal->id,
                'ke_rw_id' => $rwTujuan->id,
                'alasan' => $alasanBersih,
                'dilakukan_oleh' => $pelaku->id,
            ]);

            // E. Tandai alokasi asal sebagai DIALIHKAN
            $alokasi->update([
                'status' => AllocationStatus::Dialihkan,
            ]);

            // F. Buat alokasi baru untuk RW tujuan
            $alokasiBaru = OrderAllocation::create([
                'order_id' => $alokasi->order_id,
                'order_item_id' => $alokasi->order_item_id,
                'rw_id' => $rwTujuan->id,
                'jumlah_kg' => $alokasi->jumlah_kg,
                'jarak_km' => $jarakBaru,
                'status' => AllocationStatus::Direservasi,
                'dialokasikan_oleh' => $pelaku->isSuperadmin() ? 'superadmin' : 'admin_rw',
                'dialihkan_dari_rw_id' => $rwAsal->id,
            ]);

            // G. Kirim notifikasi ke pembeli
            if ($order->user) {
                $order->user->notify(new PengalihanLokasiNotification(
                    $order,
                    $alokasiBaru,
                    $rwAsal,
                    $rwTujuan,
                    $alasanBersih
                ));
            }

            return $alokasiBaru->fresh(['rw', 'dialihkanDariRw', 'order.user']);
        });
    }

    /**
     * Konfirmasi lele sudah siap diambil oleh Admin RW.
     */
    public function tandaiSiapDiambil(OrderAllocation $alokasi, User $pelaku): void
    {
        if (! $pelaku->isSuperadmin() && (! $pelaku->isAdmin() || $pelaku->rw_id !== $alokasi->rw_id)) {
            throw new Exception('Anda tidak memiliki hak akses untuk mengubah alokasi RW ini.');
        }

        $alokasi->markAsSiapDiambil();

        // Jika order belum siap diambil dan pembayaran sudah lunas, perbarui status order
        $order = $alokasi->order;
        if ($order->status === OrderStatus::Dibayar) {
            $order->markAsSiapDiambil();
        }
    }

    /**
     * Konfirmasi lele selesai diambil oleh pembeli di RW.
     * Mengurangi stok_kg fisik dan stok_dipesan_kg secara bersamaan.
     */
    public function selesaikanPengambilan(OrderAllocation $alokasi, User $pelaku): void
    {
        if (! $pelaku->isSuperadmin() && (! $pelaku->isAdmin() || $pelaku->rw_id !== $alokasi->rw_id)) {
            throw new Exception('Anda tidak memiliki hak akses untuk mengubah alokasi RW ini.');
        }

        if ($alokasi->status === AllocationStatus::Diambil) {
            throw new Exception('Alokasi ini sudah ditandai selesai diambil sebelumnya.');
        }

        DB::transaction(function () use ($alokasi, $pelaku) {
            $alokasi->loadMissing(['order', 'orderItem']);
            $order = $alokasi->order;
            $productId = $alokasi->orderItem->product_id;
            $jumlahKg = $alokasi->jumlah_kg;

            // Kurangi stok aktual dan stok dipesan
            $stokRw = RwStock::where('rw_id', $alokasi->rw_id)
                ->where('product_id', $productId)
                ->lockForUpdate()
                ->first();

            if ($stokRw) {
                $stokRw->stok_kg = max(0.0, round($stokRw->stok_kg - $jumlahKg, 2));
                $stokRw->stok_dipesan_kg = max(0.0, round($stokRw->stok_dipesan_kg - $jumlahKg, 2));
                $stokRw->save();

                // Catat mutasi keluar
                StockMovement::create([
                    'rw_id' => $alokasi->rw_id,
                    'product_id' => $productId,
                    'jenis' => StockMovementType::Keluar,
                    'jumlah' => $jumlahKg,
                    'referensi_type' => OrderAllocation::class,
                    'referensi_id' => $alokasi->id,
                    'catatan' => "Pesanan {$order->kode_pesanan} telah diambil oleh pembeli",
                    'dilakukan_oleh' => $pelaku->id,
                ]);
            }

            $alokasi->update(['status' => AllocationStatus::Diambil]);

            // Cek apakah seluruh alokasi pada order ini sudah diambil
            $order->checkAndMarkAsSelesai();
        });
    }
}
