<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderAllocationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'order' => $this->order ? [
                'id' => $this->order->id,
                'kode_pesanan' => $this->order->kode_pesanan,
                'total_harga' => (int) $this->order->total_harga,
                'total_harga_format' => 'Rp '.number_format($this->order->total_harga, 0, ',', '.'),
                'catatan' => $this->order->catatan,
                'created_at' => $this->order->created_at ? $this->order->created_at->format('d M Y H:i') : null,
                'status' => [
                    'value' => $this->order->status->value,
                    'label' => $this->order->status->label(),
                    'badge_color' => $this->order->status->badgeColor(),
                ],
                'user' => $this->order->user ? [
                    'id' => $this->order->user->id,
                    'name' => $this->order->user->name,
                    'no_hp' => $this->order->user->no_hp,
                    'email' => $this->order->user->email,
                ] : null,
                'payment' => $this->order->payment ? [
                    'id' => $this->order->payment->id,
                    'metode' => $this->order->payment->metode,
                    'bukti_transfer_url' => $this->order->payment->bukti_transfer
                        ? route('payments.bukti', [
                            'payment' => $this->order->payment->id,
                            'filename' => basename($this->order->payment->bukti_transfer),
                        ])
                        : null,
                    'catatan_admin' => $this->order->payment->catatan_admin,
                    'status' => [
                        'value' => $this->order->payment->status->value,
                        'label' => $this->order->payment->status->label(),
                    ],
                    'paid_at' => $this->order->payment->paid_at ? $this->order->payment->paid_at->format('d M Y H:i') : null,
                    'dikonfirmasi_pada' => $this->order->payment->dikonfirmasi_pada ? $this->order->payment->dikonfirmasi_pada->format('d M Y H:i') : null,
                    'dikonfirmasi_oleh' => $this->order->payment->dikonfirmasiOleh?->name,
                    'bukti_refund_url' => $this->order->payment->bukti_refund
                        ? route('payments.bukti_refund', [
                            'payment' => $this->order->payment->id,
                            'filename' => basename($this->order->payment->bukti_refund),
                        ])
                        : null,
                    'catatan_refund' => $this->order->payment->catatan_refund,
                    'refunded_at' => $this->order->payment->refunded_at ? $this->order->payment->refunded_at->format('d M Y H:i') : null,
                    'refunded_by' => $this->order->payment->refundedBy?->name,
                ] : null,
            ] : null,
            'order_item_id' => $this->order_item_id,
            'product' => $this->orderItem && $this->orderItem->product ? [
                'id' => $this->orderItem->product->id,
                'nama' => $this->orderItem->product->nama,
            ] : null,
            'rw_id' => $this->rw_id,
            'rw' => $this->rw ? [
                'id' => $this->rw->id,
                'nama' => $this->rw->nama,
                'alamat' => $this->rw->alamat,
                'kontak' => $this->rw->kontak,
                'jam_pengambilan' => $this->rw->jam_pengambilan,
                'latitude' => (float) $this->rw->latitude,
                'longitude' => (float) $this->rw->longitude,
            ] : null,
            'dialihkan_dari_rw' => $this->dialihkanDariRw ? [
                'id' => $this->dialihkanDariRw->id,
                'nama' => $this->dialihkanDariRw->nama,
            ] : null,
            'jumlah_kg' => (float) $this->jumlah_kg,
            'jarak_km' => (float) $this->jarak_km,
            'status' => [
                'value' => $this->status->value,
                'label' => $this->status->label(),
            ],
            'dialokasikan_oleh' => $this->dialokasikan_oleh,
            'can_be_shifted' => $this->canBeShifted(),
            'pickup_logs' => $this->whenLoaded('pickupLogs', function () {
                return $this->pickupLogs->map(fn ($log) => [
                    'id' => $log->id,
                    'dari_rw' => $log->dariRw ? $log->dariRw->nama : null,
                    'ke_rw' => $log->keRw ? $log->keRw->nama : null,
                    'alasan' => $log->alasan,
                    'dilakukan_oleh' => $log->dilakukanOleh ? $log->dilakukanOleh->name : null,
                    'waktu' => $log->created_at->format('d M Y H:i'),
                ]);
            }),
        ];
    }
}
