<?php

namespace App\Http\Controllers\User;

use App\Enums\PaymentStatus;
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

    public function checkout(Request $request): Response
    {
        $user = $request->user();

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

            // Lakukan alokasi stok ke RW terdekat
            $orderBaru = $this->alokasiStokService->alokasikan(
                $user,
                $validated['items'],
                (float) $validated['latitude'],
                (float) $validated['longitude'],
                $validated['alamat'],
                $validated['catatan'] ?? null
            );

            // Simpan file bukti transfer secara privat pada storage/app/private
            $buktiPath = null;
            if ($request->hasFile('bukti_transfer')) {
                $buktiPath = $request->file('bukti_transfer')->store('bukti_transfer', 'local');
            }

            $primaryRw = $orderBaru->allocations->first()?->rw_id;
            $metode = $validated['metode_pembayaran'];

            $statusPembayaran = PaymentStatus::Pending;
            if ($metode === 'TRANSFER' && $buktiPath) {
                $statusPembayaran = PaymentStatus::MenungguKonfirmasi;
            }

            Payment::create([
                'order_id' => $orderBaru->id,
                'rw_id' => $primaryRw,
                'midtrans_order_id' => 'PAY-'.$orderBaru->kode_pesanan,
                'metode' => $metode,
                'bukti_transfer' => $buktiPath,
                'gross_amount' => $orderBaru->total_harga,
                'status' => $statusPembayaran,
            ]);

            $pesan = $metode === 'COD'
                ? "Pesanan {$orderBaru->kode_pesanan} berhasil dibuat dengan metode Bayar di Tempat (COD)! Silakan siapkan uang pas saat pengambilan di kolam RW."
                : ($buktiPath
                    ? "Pesanan {$orderBaru->kode_pesanan} berhasil dibuat dan bukti transfer telah dikirim! Menunggu konfirmasi Admin RW."
                    : "Pesanan {$orderBaru->kode_pesanan} berhasil dibuat! Silakan transfer dan unggah bukti pembayaran.");

            return redirect()->route('user.orders.show', $orderBaru->id)->with('success', $pesan);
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

            $payment = $order->payment;
            if (! $payment) {
                $primaryRw = $order->allocations->first()?->rw_id;
                $payment = Payment::create([
                    'order_id' => $order->id,
                    'rw_id' => $primaryRw,
                    'midtrans_order_id' => 'PAY-'.$order->kode_pesanan,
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
