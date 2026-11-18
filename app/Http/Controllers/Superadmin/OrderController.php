<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Http\Resources\RwResource;
use App\Models\Order;
use App\Models\Rw;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Order::with(['user', 'items.product', 'allocations.rw', 'payment'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('rw_id')) {
            $rwId = (int) $request->query('rw_id');
            $query->whereHas('allocations', fn ($q) => $q->where('rw_id', $rwId));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('kode_pesanan', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
            });
        }

        $daftarPesanan = $query->paginate(12)->withQueryString();
        $daftarRw = Rw::where('is_active', true)->get();

        return Inertia::render('Superadmin/Pesanan', [
            'orders' => OrderResource::collection($daftarPesanan),
            'rws' => RwResource::collection($daftarRw),
            'filters' => [
                'status' => $request->query('status', ''),
                'rw_id' => $request->query('rw_id', ''),
                'search' => $request->query('search', ''),
            ],
        ]);
    }
}
