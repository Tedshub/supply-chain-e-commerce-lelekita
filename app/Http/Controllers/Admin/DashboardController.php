<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AllocationStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\OrderAllocationResource;
use App\Http\Resources\RwResource;
use App\Models\OrderAllocation;
use App\Models\Rw;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $rwId = $user->rw_id;

        $rw = Rw::with(['stocks.product'])->findOrFail($rwId);

        // Ringkasan stok RW
        $totalStokFisik = (float) $rw->stocks()->sum('stok_kg');
        $totalDipesan = (float) $rw->stocks()->sum('stok_dipesan_kg');
        $totalTersedia = max(0.0, round($totalStokFisik - $totalDipesan, 2));

        // Ringkasan alokasi pesanan di RW ini
        $pesananMenunggu = OrderAllocation::where('rw_id', $rwId)
            ->where('status', AllocationStatus::Direservasi)
            ->count();

        $pesananSiapDiambil = OrderAllocation::where('rw_id', $rwId)
            ->where('status', AllocationStatus::SiapDiambil)
            ->count();

        $pesananSelesai = OrderAllocation::where('rw_id', $rwId)
            ->where('status', AllocationStatus::Diambil)
            ->count();

        // Alokasi pesanan terbaru yang perlu tindakan
        $alokasiTerbaru = OrderAllocation::where('rw_id', $rwId)
            ->with(['order.user', 'orderItem.product', 'rw'])
            ->latest()
            ->take(5)
            ->get();

        // Riwayat mutasi stok terbaru
        $mutasiTerbaru = StockMovement::where('rw_id', $rwId)
            ->with(['product', 'user'])
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'rw' => new RwResource($rw),
            'ringkasan_stok' => [
                'stok_fisik' => $totalStokFisik,
                'stok_dipesan' => $totalDipesan,
                'stok_tersedia' => $totalTersedia,
            ],
            'ringkasan_pesanan' => [
                'menunggu' => $pesananMenunggu,
                'siap_diambil' => $pesananSiapDiambil,
                'selesai' => $pesananSelesai,
            ],
            'alokasi_terbaru' => OrderAllocationResource::collection($alokasiTerbaru),
            'mutasi_terbaru' => $mutasiTerbaru,
        ]);
    }
}
