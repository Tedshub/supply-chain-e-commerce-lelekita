<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $primaryRw = $this->allocations->first()?->rw;

        return [
            'id' => $this->id,
            'kode_pesanan' => $this->kode_pesanan,
            'user' => $this->user ? [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
                'no_hp' => $this->user->no_hp,
            ] : null,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'alamat_snapshot' => $this->alamat_snapshot,
            'total_harga' => (int) $this->total_harga,
            'total_harga_format' => 'Rp '.number_format($this->total_harga, 0, ',', '.'),
            'status' => [
                'value' => $this->status->value,
                'label' => $this->status->label(),
                'badge_color' => $this->status->badgeColor(),
            ],
            'catatan' => $this->catatan,
            'expired_at' => $this->expired_at ? $this->expired_at->format('d M Y H:i') : null,
            'created_at' => $this->created_at ? $this->created_at->format('d M Y H:i') : null,
            'items' => $this->items->map(function ($item) {
                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'nama_produk' => $item->product ? $item->product->nama : null,
                    'qty' => $item->qty,
                    'harga_satuan' => $item->harga_satuan,
                    'harga_satuan_format' => 'Rp '.number_format($item->harga_satuan, 0, ',', '.'),
                    'subtotal' => $item->subtotal,
                    'subtotal_format' => 'Rp '.number_format($item->subtotal, 0, ',', '.'),
                    'total_kg' => (float) $item->total_kg,
                ];
            }),
            'allocations' => OrderAllocationResource::collection($this->whenLoaded('allocations')),
            'rw_bank' => $primaryRw ? [
                'id' => $primaryRw->id,
                'nama' => $primaryRw->nama,
                'alamat' => $primaryRw->alamat,
                'kontak' => $primaryRw->kontak,
                'jam_pengambilan' => $primaryRw->jam_pengambilan,
                'nama_bank' => $primaryRw->nama_bank,
                'nomor_rekening' => $primaryRw->nomor_rekening,
                'atas_nama_rekening' => $primaryRw->atas_nama_rekening,
            ] : null,
            'payment' => $this->payment ? [
                'id' => $this->payment->id,
                'metode' => $this->payment->metode,
                'bukti_transfer' => $this->payment->bukti_transfer,
                'bukti_transfer_url' => $this->payment->bukti_transfer
                    ? route('payments.bukti', [
                        'payment' => $this->payment->id,
                        'filename' => basename($this->payment->bukti_transfer),
                    ])
                    : null,
                'catatan_admin' => $this->payment->catatan_admin,
                'status' => [
                    'value' => $this->payment->status->value,
                    'label' => $this->payment->status->label(),
                ],
                'paid_at' => $this->payment->paid_at ? $this->payment->paid_at->format('d M Y H:i') : null,
                'dikonfirmasi_pada' => $this->payment->dikonfirmasi_pada ? $this->payment->dikonfirmasi_pada->format('d M Y H:i') : null,
                'dikonfirmasi_oleh' => $this->payment->dikonfirmasiOleh?->name,
                'bukti_refund' => $this->payment->bukti_refund,
                'bukti_refund_url' => $this->payment->bukti_refund
                    ? route('payments.bukti_refund', [
                        'payment' => $this->payment->id,
                        'filename' => basename($this->payment->bukti_refund),
                    ])
                    : null,
                'catatan_refund' => $this->payment->catatan_refund,
                'refunded_at' => $this->payment->refunded_at ? $this->payment->refunded_at->format('d M Y H:i') : null,
                'refunded_by' => $this->payment->refundedBy?->name,
            ] : null,
        ];
    }
}
