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
            'payment' => $this->payment ? [
                'id' => $this->payment->id,
                'midtrans_order_id' => $this->payment->midtrans_order_id,
                'snap_token' => $this->payment->snap_token,
                'metode' => $this->payment->metode,
                'status' => [
                    'value' => $this->payment->status->value,
                    'label' => $this->payment->status->label(),
                ],
                'paid_at' => $this->payment->paid_at ? $this->payment->paid_at->format('d M Y H:i') : null,
            ] : null,
        ];
    }
}
