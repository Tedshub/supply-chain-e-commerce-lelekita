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

        // Daftar RW aktif beserta relasi stok produk untuk katalog & peta
        $daftarRw = Rw::where('is_active', true)
            ->with(['stocks.product'])
            ->get();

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
     * Halaman terpisah khusus untuk detail katalog produk dari RW yang dipilih.
     */
    public function detailKatalogRw(Request $request, Rw $rw): Response
    {
        abort_if(! $rw->is_active, 404, 'Kolam RW saat ini sedang tidak aktif.');

        $rw->loadMissing(['stocks.product']);

        $daftarProduk = Product::where('is_active', true)->get();
        $daftarRwLain = Rw::where('is_active', true)
            ->where('id', '!=', $rw->id)
            ->with(['stocks.product'])
            ->get();

        return Inertia::render('Public/DetailKatalogRW', [
            'rw' => new RwResource($rw),
            'products' => ProductResource::collection($daftarProduk),
            'other_rws' => RwResource::collection($daftarRwLain),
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

    /**
     * Endpoint dinamis sitemap XML untuk Google Search Console.
     */
    public function sitemap(): \Illuminate\Http\Response
    {
        $baseUrl = url('/');
        $daftarRw = Rw::where('is_active', true)->get();

        $content = view('sitemap', [
            'baseUrl' => $baseUrl,
            'daftarRw' => $daftarRw,
        ])->render();

        return response($content, 200)
            ->header('Content-Type', 'application/xml; charset=utf-8');
    }
}
