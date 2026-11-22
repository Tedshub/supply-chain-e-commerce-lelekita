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
        $query = Payment::with(['order.user', 'order.allocations.rw', 'rw', 'dikonfirmasiOleh', 'refundedBy'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('metode')) {
            $query->where('metode', $request->query('metode'));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->whereHas('order', function ($o) use ($search) {
                    $o->where('kode_pesanan', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                })->orWhereHas('rw', fn ($rw) => $rw->where('nama', 'like', "%{$search}%"));
            });
        }

        $daftarPembayaran = $query->paginate(12)->withQueryString();

        return Inertia::render('Superadmin/Pembayaran', [
            'payments' => $daftarPembayaran->through(function ($p) {
                $rwPenerima = $p->rw ?: $p->order?->allocations?->first()?->rw;

                return [
                    'id' => $p->id,
                    'order_id' => $p->order_id,
                    'kode_pesanan' => $p->order ? $p->order->kode_pesanan : '-',
                    'customer_name' => $p->order && $p->order->user ? $p->order->user->name : '-',
                    'customer_email' => $p->order && $p->order->user ? $p->order->user->email : '-',
                    'rw_id' => $rwPenerima?->id,
                    'rw_nama' => $rwPenerima ? $rwPenerima->nama : 'Kas Kelompok Kolam RW',
                    'rw_bank' => $rwPenerima && $rwPenerima->nama_bank
                        ? "{$rwPenerima->nama_bank} · {$rwPenerima->nomor_rekening} (a.n {$rwPenerima->atas_nama_rekening})"
                        : null,
                    'gross_amount' => $p->gross_amount,
                    'gross_amount_format' => 'Rp '.number_format($p->gross_amount, 0, ',', '.'),
                    'status' => [
                        'value' => $p->status->value,
                        'label' => $p->status->label(),
                    ],
                    'metode' => $p->metode ?? 'TRANSFER',
                    'bukti_transfer_url' => $p->bukti_transfer
                        ? route('payments.bukti', [
                            'payment' => $p->id,
                            'filename' => basename($p->bukti_transfer),
                        ])
                        : null,
                    'dikonfirmasi_oleh_nama' => $p->dikonfirmasiOleh?->name,
                    'dikonfirmasi_pada' => $p->dikonfirmasi_pada ? $p->dikonfirmasi_pada->format('d M Y H:i') : null,
                    'catatan_admin' => $p->catatan_admin,
                    'paid_at' => $p->paid_at ? $p->paid_at->format('d M Y H:i') : null,
                    'bukti_refund_url' => $p->bukti_refund
                        ? route('payments.bukti_refund', [
                            'payment' => $p->id,
                            'filename' => basename($p->bukti_refund),
                        ])
                        : null,
                    'catatan_refund' => $p->catatan_refund,
                    'refunded_at' => $p->refunded_at ? $p->refunded_at->format('d M Y H:i') : null,
                    'refunded_by_nama' => $p->refundedBy?->name,
                    'created_at' => $p->created_at->format('d M Y H:i'),
                ];
            }),
            'filters' => [
                'status' => $request->query('status', ''),
                'metode' => $request->query('metode', ''),
                'search' => $request->query('search', ''),
            ],
        ]);
    }
}
