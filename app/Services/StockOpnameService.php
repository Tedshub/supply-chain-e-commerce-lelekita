<?php

namespace App\Services;

use App\Enums\StockMovementType;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\StockMovement;
use App\Models\StockOpname;
use App\Models\User;
use Exception;
use Illuminate\Support\Facades\DB;

class StockOpnameService
{
    /**
     * Menyimpan hasil stock opname RW dan memperbarui stok fisik.
     *
     * @throws Exception
     */
    public function simpanOpname(
        Rw $rw,
        Product $product,
        float $stokFisik,
        ?string $catatan,
        User $pelaku,
        bool $force = false
    ): StockOpname {
        // Cek hak akses
        if (! $pelaku->isSuperadmin() && (! $pelaku->isAdmin() || $pelaku->rw_id !== $rw->id)) {
            throw new Exception('Anda tidak memiliki hak akses untuk melakukan stock opname pada RW ini.');
        }

        if ($stokFisik < 0) {
            throw new Exception('Stok fisik tidak boleh bernilai negatif.');
        }

        return DB::transaction(function () use ($rw, $product, $stokFisik, $catatan, $pelaku, $force) {
            $stokRw = RwStock::firstOrCreate(
                ['rw_id' => $rw->id, 'product_id' => $product->id],
                ['stok_kg' => 0.0, 'stok_dipesan_kg' => 0.0]
            );

            // Kunci baris stok
            $stokRw = RwStock::where('id', $stokRw->id)->lockForUpdate()->first();

            $stokSistem = (float) $stokRw->stok_kg;
            $selisih = round($stokFisik - $stokSistem, 2);

            // Validasi: catatan wajib jika terdapat selisih
            if (abs($selisih) > 0.001 && empty(trim($catatan ?? ''))) {
                throw new Exception('Terdapat selisih stok fisik dan sistem. Catatan alasan selisih wajib diisi.');
            }

            // Validasi: stok fisik tidak boleh lebih kecil dari stok yang sedang di-reserve tanpa force confirmation
            if ($stokFisik < $stokRw->stok_dipesan_kg && ! $force) {
                throw new Exception("Peringatan: Stok fisik ({$stokFisik} kg) lebih kecil dari stok yang sedang di-reserve untuk pesanan aktif ({$stokRw->stok_dipesan_kg} kg). Konfirmasi diperlukan.");
            }

            // Simpan riwayat stock opname
            $opname = StockOpname::create([
                'rw_id' => $rw->id,
                'product_id' => $product->id,
                'stok_sistem' => $stokSistem,
                'stok_fisik' => $stokFisik,
                'selisih' => $selisih,
                'catatan' => $catatan,
                'dilakukan_oleh' => $pelaku->id,
                'tanggal' => now(),
            ]);

            // Perbarui stok fisik di rw_stocks
            $stokRw->stok_kg = $stokFisik;
            $stokRw->save();

            // Catat log mutasi
            StockMovement::create([
                'rw_id' => $rw->id,
                'product_id' => $product->id,
                'jenis' => StockMovementType::Opname,
                'jumlah' => $selisih,
                'referensi_type' => StockOpname::class,
                'referensi_id' => $opname->id,
                'catatan' => $catatan ?? "Penyesuaian stock opname (selisih {$selisih} kg)",
                'dilakukan_oleh' => $pelaku->id,
            ]);

            return $opname;
        });
    }
}
