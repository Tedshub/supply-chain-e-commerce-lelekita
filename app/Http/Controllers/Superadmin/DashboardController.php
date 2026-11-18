<?php

namespace App\Http\Controllers\Superadmin;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $totalRw = Rw::count();
        $totalRwAktif = Rw::where('is_active', true)->count();
        $totalPengguna = User::count();
        $totalProduk = Product::count();

        $totalStokFisik = (float) RwStock::sum('stok_kg');
        $totalStokDipesan = (float) RwStock::sum('stok_dipesan_kg');
        $totalStokTersedia = max(0.0, round($totalStokFisik - $totalStokDipesan, 2));

        $totalPendapatan = (int) Payment::where('status', PaymentStatus::Settlement)->sum('gross_amount');
        $totalPesanan = Order::count();

        $pesananTerbaru = Order::with(['user', 'items.product', 'allocations.rw', 'payment'])
            ->latest()
            ->take(6)
            ->get();

        return Inertia::render('Superadmin/Dashboard', [
            'stats' => [
                'total_rw' => $totalRw,
                'total_rw_aktif' => $totalRwAktif,
                'total_pengguna' => $totalPengguna,
                'total_produk' => $totalProduk,
                'stok_fisik' => $totalStokFisik,
                'stok_dipesan' => $totalStokDipesan,
                'stok_tersedia' => $totalStokTersedia,
                'total_pendapatan' => $totalPendapatan,
                'total_pendapatan_format' => 'Rp '.number_format($totalPendapatan, 0, ',', '.'),
                'total_pesanan' => $totalPesanan,
            ],
            'pesanan_terbaru' => OrderResource::collection($pesananTerbaru),
        ]);
    }
}
