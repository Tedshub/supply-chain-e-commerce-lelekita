<?php

namespace App\Http\Controllers\User;

use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\RwResource;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Rw;
use App\Services\AlokasiStokService;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        protected AlokasiStokService $alokasiStokService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();

        $daftarPesanan = Order::where('user_id', $user->id)
            ->with(['items.product', 'allocations.rw', 'payment'])
            ->latest()
            ->paginate(10);

        return Inertia::render('User/Pesanan', [
            'orders' => OrderResource::collection($daftarPesanan),
        ]);
    }

    public function checkout(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user && ($user->role === UserRole::Admin || $user->role === UserRole::Superadmin)) {
            $targetRoute = $user->role === UserRole::Admin ? 'admin.dashboard' : 'superadmin.dashboard';

            return redirect()->route($targetRoute)->with('error', 'Akun Pengelola / Admin tidak dapat melakukan pemesanan.');
        }

        $daftarProduk = Product::where('is_active', true)->get();
        $daftarRw = Rw::where('is_active', true)->get();

        return Inertia::render('User/Checkout', [
            'products' => ProductResource::collection($daftarProduk),
            'rws' => RwResource::collection($daftarRw),
            'default_location' => [
                'latitude' => $user->latitude ?? -6.995549,
                'longitude' => $user->longitude ?? 110.373614,
                'alamat' => $user->alamat ?? '',
            ],
        ]);
    }

    public function store(CheckoutRequest $request): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        try {
            // Simpan / update lokasi default pembeli jika belum ada
            if (! $user->latitude || ! $user->alamat) {
                $user->update([
                    'latitude' => $validated['latitude'],
                    'longitude' => $validated['longitude'],
                    'alamat' => $validated['alamat'],
                ]);
            }

            $items = $validated['items'];
            $groupedByRw = [];

            // Kelompokkan item berdasarkan RW penyedia
            foreach ($items as $item) {
                $rwKey = ! empty($item['rw_id']) ? (int) $item['rw_id'] : 'auto';
                $groupedByRw[$rwKey][] = $item;
            }

            $createdOrders = [];
            $metode = $validated['metode_pembayaran'];

            foreach ($groupedByRw as $rwKey => $itemsInGroup) {
                $rwId = is_numeric($rwKey) ? (int) $rwKey : null;
                $targetRw = $rwId ? Rw::find($rwId) : null;
                $alamatSnapshot = $targetRw
                    ? "{$targetRw->nama} · {$targetRw->alamat} (Jam Operasional: {$targetRw->jam_pengambilan})"
                    : $validated['alamat'];

                $orderBaru = $this->alokasiStokService->alokasikan(
                    $user,
                    $itemsInGroup,
                    (float) $validated['latitude'],
                    (float) $validated['longitude'],
                    $alamatSnapshot,
                    $validated['catatan'] ?? null,
                    $rwId
                );

                // Cek file bukti transfer: periksa kunci spesifik rw (bukti_transfer_{rwId}) atau umum
                $buktiPath = null;
                $rwFileKey = $rwId ? "bukti_transfer_{$rwId}" : 'bukti_transfer';
                if ($request->hasFile($rwFileKey)) {
                    $buktiPath = $request->file($rwFileKey)->store('bukti_transfer', 'local');
                } elseif ($request->hasFile('bukti_transfer')) {
                    $buktiPath = $request->file('bukti_transfer')->store('bukti_transfer', 'local');
                }

                $primaryRw = $orderBaru->allocations->first()?->rw_id ?? $rwId;

                $statusPembayaran = PaymentStatus::Pending;
                if ($metode === 'TRANSFER' && $buktiPath) {
                    $statusPembayaran = PaymentStatus::MenungguKonfirmasi;
                }

                Payment::create([
                    'order_id' => $orderBaru->id,
                    'rw_id' => $primaryRw,
                    'metode' => $metode,
                    'bukti_transfer' => $buktiPath,
                    'gross_amount' => $orderBaru->total_harga,
                    'status' => $statusPembayaran,
                ]);

                $createdOrders[] = $orderBaru;
            }

            if (count($createdOrders) === 1) {
                $order = $createdOrders[0];
                $pesan = $metode === 'COD'
                    ? "Pesanan {$order->kode_pesanan} berhasil dibuat dengan metode Bayar di Tempat (COD)! Silakan siapkan uang pas saat pengambilan di kolam RW."
                    : ($order->payment?->bukti_transfer
                        ? "Pesanan {$order->kode_pesanan} berhasil dibuat dan bukti transfer telah dikirim! Menunggu konfirmasi Admin RW."
                        : "Pesanan {$order->kode_pesanan} berhasil dibuat! Silakan transfer dan unggah bukti pembayaran.");

                return redirect()->route('user.orders.show', $order->id)->with('success', $pesan);
            }

            $kodeList = collect($createdOrders)->pluck('kode_pesanan')->join(', ');

            return redirect()->route('user.orders.index')->with(
                'success',
                'Berhasil membuat '.count($createdOrders)." pesanan terpisah untuk masing-masing RW penyedia ({$kodeList}). Silakan lakukan konfirmasi dan unggah bukti transfer per pesanan."
            );
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function show(Request $request, Order $order): Response
    {
        Gate::authorize('view', $order);

        $order->loadMissing([
            'user',
            'items.product',
            'allocations.rw',
            'allocations.dialihkanDariRw',
            'allocations.pickupLogs.dariRw',
            'allocations.pickupLogs.keRw',
            'allocations.pickupLogs.dilakukanOleh',
            'payment.dikonfirmasiOleh',
            'payment.refundedBy',
        ]);

        return Inertia::render('User/DetailPesanan', [
            'order' => new OrderResource($order),
        ]);
    }

    public function uploadBukti(Request $request, Order $order): RedirectResponse
    {
        Gate::authorize('view', $order);

        $request->validate([
            'bukti_transfer' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ], [
            'bukti_transfer.required' => 'Pilih file bukti pembayaran terlebih dahulu.',
            'bukti_transfer.mimes' => 'Bukti pembayaran harus berformat JPG, JPEG, PNG, atau PDF.',
            'bukti_transfer.max' => 'Ukuran file bukti pembayaran maksimal 2 MB.',
        ]);

        try {
            $payment = $order->payment;

            // Hapus file bukti lama dari storage jika sebelumnya sudah ada
            if ($payment && $payment->bukti_transfer) {
                if (Storage::disk('local')->exists($payment->bukti_transfer)) {
                    Storage::disk('local')->delete($payment->bukti_transfer);
                } elseif (Storage::disk('public')->exists($payment->bukti_transfer)) {
                    Storage::disk('public')->delete($payment->bukti_transfer);
                }
            }

            // Simpan file bukti baru ke storage/app/private via disk 'local'
            $path = $request->file('bukti_transfer')->store('bukti_transfer', 'local');

            if (! $payment) {
                $primaryRw = $order->allocations->first()?->rw_id;
                Payment::create([
                    'order_id' => $order->id,
                    'rw_id' => $primaryRw,
                    'metode' => 'TRANSFER',
                    'gross_amount' => $order->total_harga,
                    'status' => PaymentStatus::MenungguKonfirmasi,
                    'bukti_transfer' => $path,
                ]);
            } else {
                $payment->update([
                    'metode' => 'TRANSFER',
                    'bukti_transfer' => $path,
                    'status' => PaymentStatus::MenungguKonfirmasi,
                    'catatan_admin' => null,
                ]);
            }

            return back()->with('success', 'Bukti pembayaran berhasil diunggah! Menunggu konfirmasi dari penjual.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function cancel(Request $request, Order $order): RedirectResponse
    {
        Gate::authorize('cancel', $order);

        try {
            $order->markAsDibatalkan();
            if ($order->payment && $order->payment->status !== PaymentStatus::Settlement) {
                $order->payment->update(['status' => PaymentStatus::Cancel]);
            }
            $this->alokasiStokService->rilisReservasi($order, 'Dibatalkan oleh pembeli');

            return back()->with('success', 'Pesanan berhasil dibatalkan dan reservasi stok telah dirilis.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
