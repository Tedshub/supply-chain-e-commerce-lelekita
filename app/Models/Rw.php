<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rw extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'alamat',
        'latitude',
        'longitude',
        'is_active',
        'kontak',
        'jam_pengambilan',
        'deskripsi',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'is_active' => 'boolean',
        ];
    }

    public function admins(): HasMany
    {
        return $this->hasMany(User::class, 'rw_id');
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(RwStock::class, 'rw_id');
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'rw_id');
    }

    public function stockOpnames(): HasMany
    {
        return $this->hasMany(StockOpname::class, 'rw_id');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(OrderAllocation::class, 'rw_id');
    }

    public function getStokTersedia(int $productId): float
    {
        $stokRw = $this->stocks()->where('product_id', $productId)->first();

        return $stokRw ? $stokRw->stok_tersedia : 0.0;
    }
}
