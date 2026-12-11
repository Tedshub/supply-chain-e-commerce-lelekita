<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\OrderAllocation;
use App\Models\Rw;
use App\Models\RwStock;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    /**
     * Tampilkan halaman rekap laporan & ekspor khusus Admin RW yang login.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $rwId = $user->rw_id;
        $rw = $user->rw ?? Rw::find($rwId);

        // Alokasi pesanan untuk RW ini
        $alokasiSelesai = OrderAllocation::where('rw_id', $rwId)
            ->where('status', AllocationStatus::Diambil)
            ->count();

        $alokasiAktif = OrderAllocation::where('rw_id', $rwId)
            ->whereIn('status', [AllocationStatus::Direservasi, AllocationStatus::SiapDiambil])
            ->count();

        // Total pendapatan khusus alokasi pesanan RW ini yang statusnya dibayar / selesai
        $totalPendapatan = OrderAllocation::where('rw_id', $rwId)
            ->whereHas('order', function ($q) {
                $q->whereIn('status', [OrderStatus::Dibayar, OrderStatus::SiapDiambil, OrderStatus::Selesai]);
            })
            ->with('orderItem')
            ->get()
            ->sum(function ($alokasi) {
                $hargaSatuan = $alokasi->orderItem?->harga_satuan ?? 0;

                return $hargaSatuan * $alokasi->jumlah_kg;
            });

        // Data stok produk khusus RW ini
        $stokRw = RwStock::where('rw_id', $rwId)
            ->with(['product'])
            ->get()
            ->map(function ($stock) {
                return [
                    'id' => $stock->id,
                    'produk' => $stock->product ? $stock->product->nama : 'Lele Segar',
                    'stok_kg' => (float) $stock->stok_kg,
                    'stok_dipesan_kg' => (float) $stock->stok_dipesan_kg,
                    'stok_tersedia' => (float) $stock->stok_tersedia,
                    'updated_at' => $stock->updated_at->format('Y-m-d H:i'),
                ];
            });

        $ringkasanStatus = [
            'direservasi' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::Direservasi)->count(),
            'dialihkan' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::Dialihkan)->count(),
            'siap_diambil' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::SiapDiambil)->count(),
            'diambil' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::Diambil)->count(),
            'dibatalkan_refund' => OrderAllocation::where('rw_id', $rwId)
                ->where(function ($q) {
                    $q->whereIn('status', [AllocationStatus::Dibatalkan, AllocationStatus::Dirilis])
                        ->orWhereHas('order.payment', fn ($p) => $p->where('status', PaymentStatus::Refund));
                })->count(),
        ];

        return Inertia::render('Admin/Laporan', [
            'rw' => [
                'id' => $rw?->id,
                'nama' => $rw?->nama ?? 'RW Anda',
                'alamat' => $rw?->alamat ?? '',
                'kontak' => $rw?->kontak ?? '',
                'jam_pengambilan' => $rw?->jam_pengambilan ?? '',
            ],
            'ringkasan' => [
                'total_pendapatan' => (int) $totalPendapatan,
                'total_pesanan_selesai' => $alokasiSelesai,
                'total_pesanan_aktif' => $alokasiAktif,
                'total_stok_tersedia_kg' => round($stokRw->sum('stok_tersedia'), 1),
            ],
            'ringkasan_status' => $ringkasanStatus,
            'stok' => $stokRw,
        ]);
    }

    /**
     * Export laporan penjualan khusus RW ini ke Microsoft Excel (.xls) dengan filter tanggal.
     */
    public function exportPenjualan(Request $request): StreamedResponse
    {
        $user = $request->user();
        $rwId = $user->rw_id;
        $rw = $user->rw ?? Rw::find($rwId);
        $namaRw = $rw ? $rw->nama : 'RW';

        $tglMulai = $request->query('tgl_mulai');
        $tglSelesai = $request->query('tgl_selesai');

        $query = OrderAllocation::where('rw_id', $rwId)
            ->with(['order.user', 'order.payment', 'orderItem.product', 'rw'])
            ->latest('created_at');

        if ($tglMulai) {
            $query->whereDate('created_at', '>=', $tglMulai);
        }
        if ($tglSelesai) {
            $query->whereDate('created_at', '<=', $tglSelesai);
        }

        $labelPeriode = ($tglMulai && $tglSelesai)
            ? "{$tglMulai}_sd_{$tglSelesai}"
            : ($tglMulai ? "mulai_{$tglMulai}" : ($tglSelesai ? "sampai_{$tglSelesai}" : date('Y-m-d')));

        $namaClean = preg_replace('/[^A-Za-z0-9_-]/', '_', strtolower($namaRw));
        $namaFile = "laporan-penjualan-{$namaClean}-{$labelPeriode}.xls";

        return new StreamedResponse(function () use ($query, $namaRw, $tglMulai, $tglSelesai) {
            echo '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
            echo '<head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8">';
            echo '<style>';
            echo 'body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; }';
            echo 'h2 { color: #17302B; margin-bottom: 4px; }';
            echo '.sub { color: #555555; margin-bottom: 12px; font-size: 10pt; }';
            echo 'table { border-collapse: collapse; width: 100%; }';
            echo 'th { background-color: #2F6B4F; color: #ffffff; padding: 8px 12px; border: 1px solid #17302B; font-weight: bold; text-align: left; }';
            echo 'td { padding: 6px 10px; border: 1px solid #d1d5db; vertical-align: top; }';
            echo 'tr:nth-child(even) { background-color: #f9fafb; }';
            echo '.num { mso-number-format:"\#\,\#\#0"; text-align: right; }';
            echo '.text { mso-number-format:"\@"; white-space: nowrap; }';
            echo '.center { text-align: center; }';
            echo '</style></head><body>';
            echo '<h2>LAPORAN PENJUALAN LELE — '.htmlspecialchars(strtoupper($namaRw)).'</h2>';
            echo '<div class="sub">Periode Transaksi: '.($tglMulai && $tglSelesai ? "{$tglMulai} s/d {$tglSelesai}" : 'Semua Transaksi').' | Diunduh: '.date('d F Y, H:i').' WIB</div>';
            echo '<table border="1">';
            echo '<thead><tr>';
            echo '<th class="center">No</th>';
            echo '<th>Kode Pesanan</th>';
            echo '<th>Tanggal & Waktu</th>';
            echo '<th>Nama Pembeli</th>';
            echo '<th>Email</th>';
            echo '<th>Alamat Pengambilan</th>';
            echo '<th>Produk Lele</th>';
            echo '<th>Jumlah (Kg)</th>';
            echo '<th>Subtotal (Rp)</th>';
            echo '<th>Status Alokasi</th>';
            echo '<th>Status Pesanan</th>';
            echo '<th>Status Bayar</th>';
            echo '<th>Metode Bayar</th>';
            echo '</tr></thead><tbody>';

            $no = 1;
            $query->chunk(100, function ($allocations) use (&$no) {
                foreach ($allocations as $alokasi) {
                    $order = $alokasi->order;
                    $item = $alokasi->orderItem;
                    $subtotal = ($item ? $item->harga_satuan : 0) * $alokasi->jumlah_kg;

                    echo '<tr>';
                    echo '<td class="center">'.$no++.'</td>';
                    echo '<td class="text">'.htmlspecialchars($order ? $order->kode_pesanan : '-').'</td>';
                    echo '<td class="text">'.($alokasi->created_at?->format('Y-m-d H:i') ?? '-').'</td>';
                    echo '<td>'.htmlspecialchars($order && $order->user ? $order->user->name : 'Akun Telah Dihapus').'</td>';
                    echo '<td>'.htmlspecialchars($order && $order->user ? $order->user->email : '-').'</td>';
                    echo '<td>'.htmlspecialchars($order ? $order->alamat_snapshot : '-').'</td>';
                    echo '<td>'.htmlspecialchars($item && $item->product ? $item->product->nama : 'Lele').'</td>';
                    echo '<td class="num">'.$alokasi->jumlah_kg.'</td>';
                    echo '<td class="num">'.(int) $subtotal.'</td>';
                    echo '<td>'.htmlspecialchars($alokasi->status->label()).'</td>';
                    echo '<td>'.htmlspecialchars($order ? $order->status->label() : '-').'</td>';
                    echo '<td>'.htmlspecialchars($order && $order->payment ? $order->payment->status->label() : '-').'</td>';
                    echo '<td>'.htmlspecialchars($order && $order->payment ? ($order->payment->metode ?? '-') : '-').'</td>';
                    echo '</tr>';
                }
            });

            echo '</tbody></table></body></html>';
        }, 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"{$namaFile}\"",
            'Cache-Control' => 'max-age=0',
        ]);
    }

    /**
     * Export laporan stok kolam khusus RW ini ke Microsoft Excel (.xls) dengan filter tanggal.
     */
    public function exportStokRw(Request $request): StreamedResponse
    {
        $user = $request->user();
        $rwId = $user->rw_id;
        $rw = $user->rw ?? Rw::find($rwId);
        $namaRw = $rw ? $rw->nama : 'RW';

        $tglMulai = $request->query('tgl_mulai');
        $tglSelesai = $request->query('tgl_selesai');

        $query = RwStock::where('rw_id', $rwId)->with(['rw', 'product'])->latest('updated_at');

        if ($tglMulai) {
            $query->whereDate('updated_at', '>=', $tglMulai);
        }
        if ($tglSelesai) {
            $query->whereDate('updated_at', '<=', $tglSelesai);
        }

        $labelPeriode = ($tglMulai && $tglSelesai)
            ? "{$tglMulai}_sd_{$tglSelesai}"
            : ($tglMulai ? "mulai_{$tglMulai}" : ($tglSelesai ? "sampai_{$tglSelesai}" : date('Y-m-d')));

        $namaClean = preg_replace('/[^A-Za-z0-9_-]/', '_', strtolower($namaRw));
        $namaFile = "laporan-stok-{$namaClean}-{$labelPeriode}.xls";

        return new StreamedResponse(function () use ($query, $namaRw, $tglMulai, $tglSelesai) {
            echo '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
            echo '<head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8">';
            echo '<style>';
            echo 'body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; }';
            echo 'h2 { color: #17302B; margin-bottom: 4px; }';
            echo '.sub { color: #555555; margin-bottom: 12px; font-size: 10pt; }';
            echo 'table { border-collapse: collapse; width: 100%; }';
            echo 'th { background-color: #2F6B4F; color: #ffffff; padding: 8px 12px; border: 1px solid #17302B; font-weight: bold; text-align: left; }';
            echo 'td { padding: 6px 10px; border: 1px solid #d1d5db; vertical-align: top; }';
            echo 'tr:nth-child(even) { background-color: #f9fafb; }';
            echo '.num { mso-number-format:"0\.0"; text-align: right; }';
            echo '.text { mso-number-format:"\@"; white-space: nowrap; }';
            echo '.center { text-align: center; }';
            echo '</style></head><body>';
            echo '<h2>LAPORAN INVENTARIS STOK KOLAM — '.htmlspecialchars(strtoupper($namaRw)).'</h2>';
            echo '<div class="sub">Filter Perubahan: '.($tglMulai && $tglSelesai ? "{$tglMulai} s/d {$tglSelesai}" : 'Semua Data Stok Terkini').' | Diunduh: '.date('d F Y, H:i').' WIB</div>';
            echo '<table border="1">';
            echo '<thead><tr>';
            echo '<th class="center">No</th>';
            echo '<th>Nama RW / Kelompok Kolam</th>';
            echo '<th>Jenis Produk Lele</th>';
            echo '<th>Stok Fisik Kolam (Kg)</th>';
            echo '<th>Stok Dipesan Pembeli (Kg)</th>';
            echo '<th>Stok Tersedia (Kg)</th>';
            echo '<th>Terakhir Diperbarui</th>';
            echo '</tr></thead><tbody>';

            $no = 1;
            $query->chunk(100, function ($stocks) use (&$no) {
                foreach ($stocks as $stock) {
                    echo '<tr>';
                    echo '<td class="center">'.$no++.'</td>';
                    echo '<td>'.htmlspecialchars($stock->rw ? $stock->rw->nama : '-').'</td>';
                    echo '<td>'.htmlspecialchars($stock->product ? $stock->product->nama : '-').'</td>';
                    echo '<td class="num">'.$stock->stok_kg.'</td>';
                    echo '<td class="num">'.$stock->stok_dipesan_kg.'</td>';
                    echo '<td class="num">'.$stock->stok_tersedia.'</td>';
                    echo '<td class="text">'.($stock->updated_at?->format('Y-m-d H:i') ?? '-').'</td>';
                    echo '</tr>';
                }
            });

            echo '</tbody></table></body></html>';
        }, 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"{$namaFile}\"",
            'Cache-Control' => 'max-age=0',
        ]);
    }
}
