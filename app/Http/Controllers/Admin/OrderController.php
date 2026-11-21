<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\GeserLokasiRequest;
use App\Http\Resources\OrderAllocationResource;
use App\Http\Resources\RwResource;
use App\Models\OrderAllocation;
use App\Models\Payment;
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
                'order.payment.dikonfirmasiOleh',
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

    public function konfirmasiPembayaran(Request $request, OrderAllocation $alokasi): RedirectResponse
    {
        Gate::authorize('updateStatus', $alokasi);

        try {
            $order = $alokasi->order;
            $payment = $order->payment;

            if (! $payment) {
                Payment::create([
                    'order_id' => $order->id,
                    'rw_id' => $alokasi->rw_id,
                    'midtrans_order_id' => 'PAY-'.$order->kode_pesanan,
                    'metode' => 'COD',
                    'gross_amount' => $order->total_harga,
                    'status' => PaymentStatus::Settlement,
                    'paid_at' => now(),
                    'dikonfirmasi_oleh' => $request->user()->id,
                    'dikonfirmasi_pada' => now(),
                ]);
            } else {
                $payment->update([
                    'status' => PaymentStatus::Settlement,
                    'paid_at' => now(),
                    'dikonfirmasi_oleh' => $request->user()->id,
                    'dikonfirmasi_pada' => now(),
                ]);
            }

            $order->markAsDibayar();

            return back()->with('success', "Pembayaran untuk pesanan {$order->kode_pesanan} berhasil dikonfirmasi lunas.");
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function tolakPembayaran(Request $request, OrderAllocation $alokasi): RedirectResponse
    {
        Gate::authorize('updateStatus', $alokasi);

        $request->validate([
            'catatan' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $order = $alokasi->order;
            $payment = $order->payment;

            if ($payment) {
                $payment->update([
                    'status' => PaymentStatus::Deny,
                    'catatan_admin' => $request->input('catatan', 'Bukti transfer tidak valid atau belum masuk ke rekening.'),
                ]);
            }

            return back()->with('success', "Bukti pembayaran pesanan {$order->kode_pesanan} ditolak. Pembeli dapat mengunggah bukti baru.");
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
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
