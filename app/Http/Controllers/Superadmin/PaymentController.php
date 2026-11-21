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
        $query = Payment::with(['order.user', 'order.allocations.rw', 'rw'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('midtrans_order_id', 'like', "%{$search}%")
                    ->orWhereHas('order', fn ($o) => $o->where('kode_pesanan', 'like', "%{$search}%"))
                    ->orWhereHas('rw', fn ($rw) => $rw->where('nama', 'like', "%{$search}%"));
            });
        }

        $daftarPembayaran = $query->paginate(12)->withQueryString();

        return Inertia::render('Superadmin/Pembayaran', [
            'payments' => $daftarPembayaran->through(function ($p) {
                $rwPenerima = $p->rw ?: $p->order?->allocations?->first()?->rw;

                return [
                    'id' => $p->id,
                    'order_id' => $p->order_id,
                    'kode_pesanan' => $p->order ? $p->order->kode_pesanan : null,
                    'customer_name' => $p->order && $p->order->user ? $p->order->user->name : null,
                    'rw_id' => $rwPenerima?->id,
                    'rw_nama' => $rwPenerima ? $rwPenerima->nama : 'Kas Kelompok Kolam RW',
                    'rw_bank' => $rwPenerima && $rwPenerima->nama_bank
                        ? "{$rwPenerima->nama_bank} · {$rwPenerima->nomor_rekening} (a.n {$rwPenerima->atas_nama_rekening})"
                        : 'Belum diisi',
                    'midtrans_order_id' => $p->midtrans_order_id,
                    'gross_amount' => $p->gross_amount,
                    'gross_amount_format' => 'Rp '.number_format($p->gross_amount, 0, ',', '.'),
                    'status' => [
                        'value' => $p->status->value,
                        'label' => $p->status->label(),
                    ],
                    'metode' => $p->metode,
                    'bukti_transfer_url' => $p->bukti_transfer
                        ? route('payments.bukti', [
                            'payment' => $p->id,
                            'filename' => basename($p->bukti_transfer),
                        ])
                        : null,
                    'catatan_admin' => $p->catatan_admin,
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
