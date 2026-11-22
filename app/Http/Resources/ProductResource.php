<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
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
            'slug' => $this->slug,
            'deskripsi' => $this->deskripsi,
            'harga' => $this->harga,
            'harga_format' => 'Rp '.number_format($this->harga, 0, ',', '.'),
            'satuan' => $this->satuan,
            'kg_per_unit' => (float) $this->kg_per_unit,
            'label' => $this->label,
            'gambar' => $this->gambar_url,
            'is_active' => (bool) $this->is_active,
            'total_stok_tersedia' => $this->totalStokTersedia(),
        ];
    }
}
