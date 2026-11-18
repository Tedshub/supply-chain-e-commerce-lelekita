<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StockOpnameRequest;
use App\Http\Resources\StockOpnameResource;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\StockOpname;
use App\Services\StockOpnameService;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockOpnameController extends Controller
{
    public function __construct(
        protected StockOpnameService $stockOpnameService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $rw = Rw::findOrFail($user->rw_id);

        $daftarProduk = Product::where('is_active', true)->get()->map(function ($produk) use ($rw) {
            $stok = RwStock::where('rw_id', $rw->id)->where('product_id', $produk->id)->first();

            return [
                'id' => $produk->id,
                'nama' => $produk->nama,
                'satuan' => $produk->satuan,
                'stok_kg' => $stok ? (float) $stok->stok_kg : 0.0,
                'stok_dipesan_kg' => $stok ? (float) $stok->stok_dipesan_kg : 0.0,
                'stok_tersedia' => $stok ? (float) $stok->stok_tersedia : 0.0,
            ];
        });

        $riwayatOpname = StockOpname::where('rw_id', $rw->id)
            ->with(['product', 'user'])
            ->latest()
            ->paginate(10);

        return Inertia::render('Admin/StockOpname', [
            'rw' => [
                'id' => $rw->id,
                'nama' => $rw->nama,
            ],
            'products_stock' => $daftarProduk,
            'opname_history' => StockOpnameResource::collection($riwayatOpname),
        ]);
    }

    public function store(StockOpnameRequest $request): RedirectResponse
    {
        $user = $request->user();
        $rw = Rw::findOrFail($user->rw_id);
        $validated = $request->validated();
        $produk = Product::findOrFail($validated['product_id']);

        try {
            $this->stockOpnameService->simpanOpname(
                $rw,
                $produk,
                (float) $validated['stok_fisik'],
                $validated['catatan'] ?? null,
                $user,
                (bool) ($validated['force'] ?? false)
            );

            return back()->with('success', "Stock opname untuk {$produk->nama} berhasil disimpan dan stok fisik telah diperbarui.");
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
