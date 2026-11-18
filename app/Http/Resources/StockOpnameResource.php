<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockOpnameResource extends JsonResource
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
            'rw_id' => $this->rw_id,
            'rw_nama' => $this->rw ? $this->rw->nama : null,
            'product_id' => $this->product_id,
            'product_nama' => $this->product ? $this->product->nama : null,
            'stok_sistem' => (float) $this->stok_sistem,
            'stok_fisik' => (float) $this->stok_fisik,
            'selisih' => (float) $this->selisih,
            'catatan' => $this->catatan,
            'dilakukan_oleh' => $this->user ? $this->user->name : null,
            'tanggal' => $this->tanggal ? $this->tanggal->format('d M Y H:i') : null,
        ];
    }
}
