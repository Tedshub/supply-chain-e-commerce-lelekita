<?php

namespace App\Http\Controllers\Superadmin;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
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
     * Tampilkan halaman rekap laporan & ekspor.
     */
    public function index(): Response
    {
        $totalPendapatan = Order::where('status', OrderStatus::Dibayar)
            ->orWhere('status', OrderStatus::SiapDiambil)
            ->orWhere('status', OrderStatus::Selesai)
            ->sum('total_harga');

        $totalPesananSelesai = Order::where('status', OrderStatus::Selesai)->count();
        $totalPesananAktif = Order::whereIn('status', [OrderStatus::MenungguPembayaran, OrderStatus::Dibayar, OrderStatus::SiapDiambil])->count();

        $stokPerRw = Rw::with(['stocks.product'])->get()->map(function ($rw) {
            return [
                'id' => $rw->id,
                'nama' => $rw->nama,
                'alamat' => $rw->alamat,
                'is_active' => $rw->is_active,
                'total_stok_kg' => $rw->stocks->sum('stok_kg'),
                'total_dipesan_kg' => $rw->stocks->sum('stok_dipesan_kg'),
                'total_tersedia_kg' => $rw->stocks->sum('stok_tersedia'),
            ];
        });

        $ringkasanStatus = [
            'direservasi' => OrderAllocation::where('status', AllocationStatus::Direservasi)->count(),
            'dialihkan' => OrderAllocation::where('status', AllocationStatus::Dialihkan)->count(),
            'siap_diambil' => OrderAllocation::where('status', AllocationStatus::SiapDiambil)->count(),
            'diambil' => OrderAllocation::where('status', AllocationStatus::Diambil)->count(),
            'dibatalkan_refund' => OrderAllocation::where(function ($q) {
                $q->whereIn('status', [AllocationStatus::Dibatalkan, AllocationStatus::Dirilis])
                    ->orWhereHas('order.payment', fn ($p) => $p->where('status', PaymentStatus::Refund));
            })->count(),
        ];

        return Inertia::render('Superadmin/Laporan', [
            'ringkasan' => [
                'total_pendapatan' => (int) $totalPendapatan,
                'total_pesanan_selesai' => $totalPesananSelesai,
                'total_pesanan_aktif' => $totalPesananAktif,
                'total_rw' => $stokPerRw->count(),
            ],
            'ringkasan_status' => $ringkasanStatus,
            'stok_rw' => $stokPerRw,
        ]);
    }

    /**
     * Export laporan penjualan lele ke format Microsoft Excel (.xls) dengan filter tanggal.
     */
    public function exportPenjualan(Request $request): StreamedResponse
    {
        $tglMulai = $request->query('tgl_mulai');
        $tglSelesai = $request->query('tgl_selesai');

        $query = Order::with(['user', 'payment', 'allocations.rw'])->latest();

        if ($tglMulai) {
            $query->whereDate('created_at', '>=', $tglMulai);
        }
        if ($tglSelesai) {
            $query->whereDate('created_at', '<=', $tglSelesai);
        }

        $labelPeriode = ($tglMulai && $tglSelesai)
            ? "{$tglMulai}_sd_{$tglSelesai}"
            : ($tglMulai ? "mulai_{$tglMulai}" : ($tglSelesai ? "sampai_{$tglSelesai}" : date('Y-m-d')));

        $namaFile = "laporan-penjualan-lelekita-{$labelPeriode}.xls";

        return new StreamedResponse(function () use ($query, $tglMulai, $tglSelesai) {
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
            echo '<h2>LAPORAN PENJUALAN LELE — LELEKITA (SUPERADMIN)</h2>';
            echo '<div class="sub">Periode Transaksi: '.($tglMulai && $tglSelesai ? "{$tglMulai} s/d {$tglSelesai}" : 'Semua Transaksi').' | Diunduh: '.date('d F Y, H:i').' WIB</div>';
            echo '<table border="1">';
            echo '<thead><tr>';
            echo '<th class="center">No</th>';
            echo '<th>Kode Pesanan</th>';
            echo '<th>Tanggal & Waktu</th>';
            echo '<th>Nama Pembeli</th>';
            echo '<th>Email</th>';
            echo '<th>Alamat Pengambilan</th>';
            echo '<th>RW Pengambilan</th>';
            echo '<th>Total Harga (Rp)</th>';
            echo '<th>Status Pesanan</th>';
            echo '<th>Status Pembayaran</th>';
            echo '<th>Metode Bayar</th>';
            echo '</tr></thead><tbody>';

            $no = 1;
            $query->chunk(100, function ($orders) use (&$no) {
                foreach ($orders as $order) {
                    $rwNames = $order->allocations->map(fn ($a) => $a->rw?->nama)->filter()->unique()->join(', ');
                    echo '<tr>';
                    echo '<td class="center">'.$no++.'</td>';
                    echo '<td class="text">'.htmlspecialchars($order->kode_pesanan).'</td>';
                    echo '<td class="text">'.($order->created_at?->format('Y-m-d H:i') ?? '-').'</td>';
                    echo '<td>'.htmlspecialchars($order->user ? $order->user->name : 'Akun Telah Dihapus').'</td>';
                    echo '<td>'.htmlspecialchars($order->user ? $order->user->email : '-').'</td>';
                    echo '<td>'.htmlspecialchars($order->alamat_snapshot).'</td>';
                    echo '<td>'.htmlspecialchars($rwNames ?: '-').'</td>';
                    echo '<td class="num">'.(int) $order->total_harga.'</td>';
                    echo '<td>'.htmlspecialchars($order->status->label()).'</td>';
                    echo '<td>'.htmlspecialchars($order->payment ? $order->payment->status->label() : '-').'</td>';
                    echo '<td>'.htmlspecialchars($order->payment ? ($order->payment->metode ?? '-') : '-').'</td>';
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
     * Export laporan stok RW ke format Microsoft Excel (.xls) dengan filter tanggal.
     */
    public function exportStokRw(Request $request): StreamedResponse
    {
        $tglMulai = $request->query('tgl_mulai');
        $tglSelesai = $request->query('tgl_selesai');

        $query = RwStock::with(['rw', 'product'])->latest('updated_at');

        if ($tglMulai) {
            $query->whereDate('updated_at', '>=', $tglMulai);
        }
        if ($tglSelesai) {
            $query->whereDate('updated_at', '<=', $tglSelesai);
        }

        $labelPeriode = ($tglMulai && $tglSelesai)
            ? "{$tglMulai}_sd_{$tglSelesai}"
            : ($tglMulai ? "mulai_{$tglMulai}" : ($tglSelesai ? "sampai_{$tglSelesai}" : date('Y-m-d')));

        $namaFile = "laporan-stok-rw-lelekita-{$labelPeriode}.xls";

        return new StreamedResponse(function () use ($query, $tglMulai, $tglSelesai) {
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
            echo '<h2>LAPORAN INVENTARIS STOK KOLAM RW — LELEKITA</h2>';
            echo '<div class="sub">Filter Perubahan: '.($tglMulai && $tglSelesai ? "{$tglMulai} s/d {$tglSelesai}" : 'Semua Data Stok Terkini').' | Diunduh: '.date('d F Y, H:i').' WIB</div>';
            echo '<table border="1">';
            echo '<thead><tr>';
            echo '<th class="center">No</th>';
            echo '<th>Nama RW / Kelompok Kolam</th>';
            echo '<th>Alamat Kolam</th>';
            echo '<th>Status RW</th>';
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
                    echo '<td>'.htmlspecialchars($stock->rw ? $stock->rw->alamat : '-').'</td>';
                    echo '<td>'.($stock->rw && $stock->rw->is_active ? 'Aktif' : 'Nonaktif').'</td>';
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
