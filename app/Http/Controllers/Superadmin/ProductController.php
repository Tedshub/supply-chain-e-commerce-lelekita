<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $daftarProduk = Product::with(['rwStocks'])->latest()->paginate(10);

        return Inertia::render('Superadmin/Produk', [
            'products' => ProductResource::collection($daftarProduk),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:1000'],
            'harga' => ['required', 'integer', 'min:1000'],
            'satuan' => ['required', 'string', 'max:20'],
            'kg_per_unit' => ['required', 'numeric', 'min:0.1'],
            'label' => ['nullable', 'string', 'max:50'],
            'gambar' => ['nullable'],
        ]);

        if ($request->hasFile('gambar')) {
            $request->validate([
                'gambar' => ['file', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            ]);
            $path = $request->file('gambar')->store('products', 'local');
            $validated['gambar'] = $path;
        } else {
            $validated['gambar'] = 'products/lele.png';
        }

        $slug = Str::slug($validated['nama']).'-'.Str::random(4);

        $produk = Product::create([
            ...$validated,
            'slug' => $slug,
            'is_active' => true,
        ]);

        // Buat baris stok pada semua RW yang ada
        $semuaRw = Rw::all();
        foreach ($semuaRw as $rw) {
            RwStock::firstOrCreate(
                ['rw_id' => $rw->id, 'product_id' => $produk->id],
                ['stok_kg' => 0.0, 'stok_dipesan_kg' => 0.0]
            );
        }

        return back()->with('success', "Produk {$produk->nama} berhasil ditambahkan.");
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:1000'],
            'harga' => ['required', 'integer', 'min:1000'],
            'satuan' => ['required', 'string', 'max:20'],
            'kg_per_unit' => ['required', 'numeric', 'min:0.1'],
            'label' => ['nullable', 'string', 'max:50'],
            'gambar' => ['nullable'],
        ]);

        if ($request->hasFile('gambar')) {
            $request->validate([
                'gambar' => ['file', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            ]);
            $path = $request->file('gambar')->store('products', 'local');
            $validated['gambar'] = $path;
        } else {
            unset($validated['gambar']);
        }

        $product->update($validated);

        return back()->with('success', "Produk {$product->nama} berhasil diperbarui.");
    }

    public function toggleActive(Product $product): RedirectResponse
    {
        $product->update(['is_active' => ! $product->is_active]);

        $statusText = $product->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Produk {$product->nama} berhasil {$statusText}.");
    }
}
