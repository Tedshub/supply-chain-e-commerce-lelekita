<?php

namespace App\Http\Controllers\Superadmin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Payment::with(['order.user'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('midtrans_order_id', 'like', "%{$search}%")
                    ->orWhereHas('order', fn ($o) => $o->where('kode_pesanan', 'like', "%{$search}%"));
            });
        }

        $daftarPembayaran = $query->paginate(12)->withQueryString();

        return Inertia::render('Superadmin/Pembayaran', [
            'payments' => $daftarPembayaran->through(function ($p) {
                return [
                    'id' => $p->id,
                    'order_id' => $p->order_id,
                    'kode_pesanan' => $p->order ? $p->order->kode_pesanan : null,
                    'customer_name' => $p->order && $p->order->user ? $p->order->user->name : null,
                    'midtrans_order_id' => $p->midtrans_order_id,
                    'gross_amount' => $p->gross_amount,
                    'gross_amount_format' => 'Rp '.number_format($p->gross_amount, 0, ',', '.'),
                    'status' => [
                        'value' => $p->status->value,
                        'label' => $p->status->label(),
                    ],
                    'metode' => $p->metode,
                    'payload_notifikasi' => $p->payload_notifikasi,
                    'paid_at' => $p->paid_at ? $p->paid_at->format('d M Y H:i') : null,
                    'created_at' => $p->created_at->format('d M Y H:i'),
                ];
            }),
            'filters' => [
                'status' => $request->query('status', ''),
                'search' => $request->query('search', ''),
            ],
        ]);
    }
}
