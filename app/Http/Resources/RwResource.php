<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RwResource extends JsonResource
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
            'nama' => $this->nama,
            'alamat' => $this->alamat,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'is_active' => (bool) $this->is_active,
            'kontak' => $this->kontak,
            'jam_pengambilan' => $this->jam_pengambilan,
            'deskripsi' => $this->deskripsi,
            'jarak_km' => isset($this->jarak_km) ? (float) $this->jarak_km : null,
            'stocks' => $this->whenLoaded('stocks', function () {
                return $this->stocks->map(function ($stok) {
                    return [
                        'id' => $stok->id,
                        'product_id' => $stok->product_id,
                        'product_nama' => $stok->product ? $stok->product->nama : null,
                        'stok_kg' => (float) $stok->stok_kg,
                        'stok_dipesan_kg' => (float) $stok->stok_dipesan_kg,
                        'stok_tersedia' => (float) $stok->stok_tersedia,
                    ];
                });
            }),
            'admins_count' => $this->whenCounted('admins'),
        ];
    }
}
