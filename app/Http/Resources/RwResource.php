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
        $canViewBankInfo = $request->user() !== null && ! $request->routeIs('home', 'rw.catalog', 'api.rw_terdekat');

        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'alamat' => $this->alamat,
            'latitude' => (float) $this->latitude,
            'longitude' => (float) $this->longitude,
            'is_active' => (bool) $this->is_active,
            'kontak' => $this->kontak,
            'jam_buka' => $this->jam_buka ? substr((string) $this->jam_buka, 0, 5) : '08:00',
            'jam_tutup' => $this->jam_tutup ? substr((string) $this->jam_tutup, 0, 5) : '17:00',
            'jam_pengambilan' => $this->jam_pengambilan,
            'deskripsi' => $this->deskripsi,
            'nama_bank' => $this->when($canViewBankInfo, $this->nama_bank),
            'nomor_rekening' => $this->when($canViewBankInfo, $this->nomor_rekening),
            'atas_nama_rekening' => $this->when($canViewBankInfo, $this->atas_nama_rekening),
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
