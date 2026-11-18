<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateRwProfileRequest;
use App\Http\Resources\RwResource;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RwController extends Controller
{
    public function index(Request $request): Response
    {
        $daftarRw = Rw::with(['admins', 'stocks.product'])
            ->withCount('admins')
            ->latest()
            ->paginate(10);

        return Inertia::render('Superadmin/Rw', [
            'rws' => RwResource::collection($daftarRw),
        ]);
    }

    public function store(UpdateRwProfileRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $rw = Rw::create([
            ...$validated,
            'is_active' => true,
        ]);

        // Inisialisasi stok 0 untuk setiap produk yang ada
        $semuaProduk = Product::all();
        foreach ($semuaProduk as $produk) {
            RwStock::firstOrCreate(
                ['rw_id' => $rw->id, 'product_id' => $produk->id],
                ['stok_kg' => 0.0, 'stok_dipesan_kg' => 0.0]
            );
        }

        return back()->with('success', "RW {$rw->nama} berhasil ditambahkan.");
    }

    public function update(UpdateRwProfileRequest $request, Rw $rw): RedirectResponse
    {
        $validated = $request->validated();
        $rw->update($validated);

        return back()->with('success', "Data RW {$rw->nama} berhasil diperbarui.");
    }

    public function toggleActive(Rw $rw): RedirectResponse
    {
        $rw->update(['is_active' => ! $rw->is_active]);

        $statusText = $rw->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "RW {$rw->nama} berhasil {$statusText}.");
    }
}
