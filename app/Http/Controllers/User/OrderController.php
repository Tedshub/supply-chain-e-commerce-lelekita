<?php

namespace App\Http\Controllers\User;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Http\Resources\ProductResource;
use App\Models\Order;
use App\Models\Product;
use App\Services\AlokasiStokService;
use App\Services\MidtransService;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function __construct(
        protected AlokasiStokService $alokasiStokService,
        protected MidtransService $midtransService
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

        return Inertia::render('User/Checkout', [
            'products' => ProductResource::collection($daftarProduk),
            'default_location' => [
                'latitude' => $user->latitude ?? -6.2088,
                'longitude' => $user->longitude ?? 106.8456,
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

            // Generate Midtrans Snap Token
            $this->midtransService->createSnapToken($orderBaru);

            return redirect()->route('user.orders.show', $orderBaru->id)
                ->with('success', "Pesanan {$orderBaru->kode_pesanan} berhasil dibuat! Silakan selesaikan pembayaran.");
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
            'payment',
        ]);

        // Pastikan snap token tersedia jika masih menunggu pembayaran
        if ($order->status === OrderStatus::MenungguPembayaran) {
            if (! $order->payment || ! $order->payment->snap_token) {
                $this->midtransService->createSnapToken($order);
                $order->load('payment');
            }
        }

        return Inertia::render('User/DetailPesanan', [
            'order' => new OrderResource($order),
            'midtrans_client_key' => config('midtrans.client_key'),
        ]);
    }

    public function cancel(Request $request, Order $order): RedirectResponse
    {
        Gate::authorize('cancel', $order);

        try {
            $order->markAsDibatalkan();
            $this->alokasiStokService->rilisReservasi($order, 'Dibatalkan oleh pembeli');

            return back()->with('success', 'Pesanan berhasil dibatalkan dan reservasi stok telah dirilis.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
