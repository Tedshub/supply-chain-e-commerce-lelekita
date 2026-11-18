<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\GeserLokasiRequest;
use App\Http\Resources\OrderAllocationResource;
use App\Http\Resources\RwResource;
use App\Models\OrderAllocation;
use App\Models\Rw;
use App\Services\PengalihanLokasiService;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        protected PengalihanLokasiService $pengalihanLokasiService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $rwId = $user->rw_id;

        $query = OrderAllocation::where('rw_id', $rwId)
            ->with([
                'order.user',
                'orderItem.product',
                'rw',
                'dialihkanDariRw',
                'pickupLogs.dariRw',
                'pickupLogs.keRw',
                'pickupLogs.dilakukanOleh',
            ]);

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        $daftarAlokasi = $query->latest()->paginate(10);

        // Ambil daftar RW aktif lain yang bisa menjadi tujuan pergeseran
        $daftarRwTujuan = Rw::where('is_active', true)
            ->where('id', '!=', $rwId)
            ->with(['stocks.product'])
            ->get();

        return Inertia::render('Admin/Pesanan', [
            'allocations' => OrderAllocationResource::collection($daftarAlokasi),
            'rw_tujuan_list' => RwResource::collection($daftarRwTujuan),
            'filter_status' => $request->query('status', ''),
        ]);
    }

    public function tandaiSiapDiambil(Request $request, OrderAllocation $alokasi): RedirectResponse
    {
        Gate::authorize('updateStatus', $alokasi);

        try {
            $this->pengalihanLokasiService->tandaiSiapDiambil($alokasi, $request->user());

            return back()->with('success', 'Status alokasi berhasil diubah menjadi Siap Diambil.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function selesaikanPengambilan(Request $request, OrderAllocation $alokasi): RedirectResponse
    {
        Gate::authorize('updateStatus', $alokasi);

        try {
            $this->pengalihanLokasiService->selesaikanPengambilan($alokasi, $request->user());

            return back()->with('success', 'Pengambilan lele selesai dikonfirmasi. Stok fisik berhasil dipotong.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function geser(GeserLokasiRequest $request, OrderAllocation $alokasi): RedirectResponse
    {
        Gate::authorize('shift', $alokasi);

        $validated = $request->validated();
        $rwTujuan = Rw::findOrFail($validated['rw_tujuan_id']);

        try {
            $this->pengalihanLokasiService->geser(
                $alokasi,
                $rwTujuan,
                $validated['alasan'],
                $request->user()
            );

            return back()->with('success', "Titik pengambilan lele berhasil digeser ke {$rwTujuan->nama}. Pembeli telah diberi tahu melalui notifikasi.");
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
