<?php

namespace App\Http\Controllers\Superadmin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Models\Order;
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

        return Inertia::render('Superadmin/Laporan', [
            'ringkasan' => [
                'total_pendapatan' => (int) $totalPendapatan,
                'total_pesanan_selesai' => $totalPesananSelesai,
                'total_pesanan_aktif' => $totalPesananAktif,
                'total_rw' => $stokPerRw->count(),
            ],
            'stok_rw' => $stokPerRw,
        ]);
    }

    /**
     * Export laporan penjualan lele ke CSV native PHP.
     */
    public function exportPenjualan(Request $request): StreamedResponse
    {
        $namaFile = 'laporan-penjualan-lelekita-'.date('Y-m-d').'.csv';

        return new StreamedResponse(function () {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['Kode Pesanan', 'Tanggal', 'Nama Pembeli', 'Email', 'Alamat', 'Total Harga', 'Status Pesanan', 'Status Bayar', 'Metode Bayar']);

            Order::with(['user', 'payment'])->chunk(100, function ($orders) use ($handle) {
                foreach ($orders as $order) {
                    fputcsv($handle, [
                        $order->kode_pesanan,
                        $order->created_at->format('Y-m-d H:i'),
                        $order->user ? $order->user->name : '',
                        $order->user ? $order->user->email : '',
                        $order->alamat_snapshot,
                        $order->total_harga,
                        $order->status->label(),
                        $order->payment ? $order->payment->status->label() : '-',
                        $order->payment ? ($order->payment->metode ?? '-') : '-',
                    ]);
                }
            });

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$namaFile}\"",
        ]);
    }

    /**
     * Export laporan stok RW ke CSV native PHP.
     */
    public function exportStokRw(Request $request): StreamedResponse
    {
        $namaFile = 'laporan-stok-rw-lelekita-'.date('Y-m-d').'.csv';

        return new StreamedResponse(function () {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['Nama RW', 'Alamat RW', 'Status RW', 'Produk', 'Stok Fisik (Kg)', 'Stok Dipesan (Kg)', 'Stok Tersedia (Kg)']);

            RwStock::with(['rw', 'product'])->chunk(100, function ($stocks) use ($handle) {
                foreach ($stocks as $stock) {
                    fputcsv($handle, [
                        $stock->rw ? $stock->rw->nama : '',
                        $stock->rw ? $stock->rw->alamat : '',
                        $stock->rw && $stock->rw->is_active ? 'Aktif' : 'Nonaktif',
                        $stock->product ? $stock->product->nama : '',
                        $stock->stok_kg,
                        $stock->stok_dipesan_kg,
                        $stock->stok_tersedia,
                    ]);
                }
            });

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$namaFile}\"",
        ]);
    }
}
