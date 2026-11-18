<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Http\Resources\ProductResource;
use App\Http\Resources\RwResource;
use App\Models\Order;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Services\HitungJarakService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LandingPageController extends Controller
{
    public function __construct(
        protected HitungJarakService $hitungJarakService
    ) {}

    public function index(Request $request): Response
    {
        // Ambil produk lele aktif
        $daftarProduk = Product::query()
            ->where('is_active', true)
            ->with(['rwStocks'])
            ->get();

        // Hitung total lele segar tersedia dari seluruh RW aktif
        $totalStokKg = (float) RwStock::query()
            ->whereHas('rw', fn ($query) => $query->where('is_active', true))
            ->selectRaw('SUM(stok_kg - stok_dipesan_kg) as total')
            ->value('total') ?? 0.0;

        // Hitung jumlah RW aktif
        $totalRwAktif = Rw::where('is_active', true)->count();

        // Hitung jumlah pesanan sukses
        $totalKeluargaTerlayani = Order::whereIn('status', [
            OrderStatus::Dibayar,
            OrderStatus::SiapDiambil,
            OrderStatus::Selesai,
        ])->count() + 1200; // Baseline ditambah angka transaksi riil

        // Daftar RW aktif untuk peta jaringan
        $daftarRw = Rw::where('is_active', true)->take(8)->get();

        return Inertia::render('Public/Welcome', [
            'products' => ProductResource::collection($daftarProduk),
            'stats' => [
                'total_stok_kg' => round($totalStokKg, 1),
                'total_rw_aktif' => $totalRwAktif,
                'total_keluarga' => $totalKeluargaTerlayani,
            ],
            'network_rws' => RwResource::collection($daftarRw),
        ]);
    }

    /**
     * Endpoint API untuk mencari RW terdekat berdasarkan koordinat user.
     */
    public function cekRwTerdekat(Request $request): JsonResponse
    {
        $lat = (float) $request->query('lat');
        $lon = (float) $request->query('lon');

        if (! $lat || ! $lon) {
            return response()->json(['error' => 'Koordinat tidak valid'], 422);
        }

        $rwTerdekat = $this->hitungJarakService->getRwTerdekat($lat, $lon, 35.0);

        return response()->json([
            'rw_terdekat' => RwResource::collection($rwTerdekat),
        ]);
    }
}
