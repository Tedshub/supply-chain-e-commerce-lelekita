<?php

namespace App\Http\Controllers\Admin;

use App\Enums\AllocationStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\GeserLokasiRequest;
use App\Http\Resources\OrderAllocationResource;
use App\Http\Resources\RwResource;
use App\Models\OrderAllocation;
use App\Models\Payment;
use App\Models\Rw;
use App\Services\AlokasiStokService;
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
        protected PengalihanLokasiService $pengalihanLokasiService,
        protected AlokasiStokService $alokasiStokService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $rwId = $user->rw_id;

        $query = OrderAllocation::where('rw_id', $rwId)
            ->with([
                'order.user',
                'order.payment.dikonfirmasiOleh',
                'order.payment.refundedBy',
                'orderItem.product',
                'rw',
                'dialihkanDariRw',
                'pickupLogs.dariRw',
                'pickupLogs.keRw',
                'pickupLogs.dilakukanOleh',
            ]);

        $statusFilter = $request->query('status', 'DIRESERVASI');
        if (! in_array($statusFilter, ['DIRESERVASI', 'DIALIHKAN', 'SIAP_DIAMBIL', 'DIAMBIL', 'DIBATALKAN_REFUND'])) {
            $statusFilter = 'DIRESERVASI';
        }

        if ($statusFilter === 'DIBATALKAN_REFUND') {
            $query->where(function ($q) {
                $q->whereIn('status', [AllocationStatus::Dibatalkan, AllocationStatus::Dirilis])
                    ->orWhereHas('order.payment', fn ($p) => $p->where('status', PaymentStatus::Refund));
            });
        } else {
            $query->where('status', $statusFilter);
        }

        $daftarAlokasi = $query->latest()->paginate(10);

        // Hitung jumlah pesanan untuk setiap filter tahapan di RW ini
        $statusCounts = [
            'DIRESERVASI' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::Direservasi)->count(),
            'DIALIHKAN' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::Dialihkan)->count(),
            'SIAP_DIAMBIL' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::SiapDiambil)->count(),
            'DIAMBIL' => OrderAllocation::where('rw_id', $rwId)->where('status', AllocationStatus::Diambil)->count(),
            'DIBATALKAN_REFUND' => OrderAllocation::where('rw_id', $rwId)
                ->where(function ($q) {
                    $q->whereIn('status', [AllocationStatus::Dibatalkan, AllocationStatus::Dirilis])
                        ->orWhereHas('order.payment', fn ($p) => $p->where('status', PaymentStatus::Refund));
                })->count(),
        ];

        // Ambil daftar RW aktif lain yang bisa menjadi tujuan pergeseran
        $daftarRwTujuan = Rw::where('is_active', true)
            ->where('id', '!=', $rwId)
            ->with(['stocks.product'])
            ->get();

        return Inertia::render('Admin/Pesanan', [
            'allocations' => OrderAllocationResource::collection($daftarAlokasi),
            'rw_tujuan_list' => RwResource::collection($daftarRwTujuan),
            'filter_status' => $statusFilter,
            'status_counts' => $statusCounts,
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

            // Pembayaran diterima: pesanan dan alokasi langsung menuju tahap SIAP_DIAMBIL
            $order->markAsSiapDiambil();
            $alokasi->update(['status' => AllocationStatus::SiapDiambil]);

            return back()->with('success', "Pembayaran untuk pesanan {$order->kode_pesanan} diterima. Pesanan langsung masuk ke tahap Siap Diambil.");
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

            // Pembayaran ditolak: pesanan dan alokasi masuk ke DIBATALKAN dan reservasi dirilis
            $alokasi->update(['status' => AllocationStatus::Dibatalkan]);
            $order->markAsDibatalkan();
            $this->alokasiStokService->rilisReservasi($order, 'Pembayaran ditolak: '.($request->input('catatan') ?: 'Bukti transfer tidak valid'));

            return back()->with('success', "Pembayaran pesanan {$order->kode_pesanan} ditolak. Pesanan masuk ke tahap Dibatalkan dan reservasi stok telah dirilis.");
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function prosesRefund(Request $request, OrderAllocation $alokasi): RedirectResponse
    {
        Gate::authorize('updateStatus', $alokasi);

        $request->validate([
            'bukti_refund' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
            'catatan_refund' => ['nullable', 'string', 'max:500'],
        ], [
            'bukti_refund.required' => 'Pilih file bukti pengembalian dana (refund) terlebih dahulu.',
            'bukti_refund.mimes' => 'Bukti refund harus berformat JPG, JPEG, PNG, atau PDF.',
            'bukti_refund.max' => 'Ukuran file bukti refund maksimal 2 MB.',
        ]);

        try {
            $order = $alokasi->order;
            $payment = $order->payment;

            $path = $request->file('bukti_refund')->store('bukti_refund', 'local');

            if ($payment) {
                $payment->update([
                    'status' => PaymentStatus::Refund,
                    'bukti_refund' => $path,
                    'catatan_refund' => $request->input('catatan_refund', 'Pengembalian dana (refund) telah dikirim oleh Admin RW.'),
                    'refunded_by' => $request->user()->id,
                    'refunded_at' => now(),
                ]);
            } else {
                Payment::create([
                    'order_id' => $order->id,
                    'rw_id' => $alokasi->rw_id,
                    'metode' => 'TRANSFER',
                    'gross_amount' => $order->total_harga,
                    'status' => PaymentStatus::Refund,
                    'bukti_refund' => $path,
                    'catatan_refund' => $request->input('catatan_refund', 'Pengembalian dana (refund) telah dikirim oleh Admin RW.'),
                    'refunded_by' => $request->user()->id,
                    'refunded_at' => now(),
                ]);
            }

            $alokasi->update(['status' => AllocationStatus::Dibatalkan]);
            $order->markAsDibatalkan();
            if ($alokasi->status === AllocationStatus::Direservasi) {
                $this->alokasiStokService->rilisReservasi($order, 'Pesanan di-refund oleh Admin RW');
            }

            return back()->with('success', "Proses refund pesanan {$order->kode_pesanan} berhasil diproses dan bukti transfer refund telah diunggah. Alokasi masuk ke tahap Dibatalkan/Refund.");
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
