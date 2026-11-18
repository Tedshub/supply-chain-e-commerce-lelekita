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
