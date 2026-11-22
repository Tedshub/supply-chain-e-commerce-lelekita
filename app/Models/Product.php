<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'slug',
        'deskripsi',
        'harga',
        'satuan',
        'kg_per_unit',
        'label',
        'gambar',
        'is_active',
    ];

    protected $casts = [
        'harga' => 'integer',
        'kg_per_unit' => 'float',
        'is_active' => 'boolean',
    ];

    protected $appends = [
        'gambar_url',
    ];

    public function getGambarUrlAttribute(): string
    {
        if ($this->gambar) {
            if (str_starts_with($this->gambar, 'http://') || str_starts_with($this->gambar, 'https://')) {
                return $this->gambar;
            }
            if (str_starts_with($this->gambar, 'products/')) {
                return route('products.image', basename($this->gambar));
            }
            if (file_exists(storage_path('app/private/products/'.basename($this->gambar)))) {
                return route('products.image', basename($this->gambar));
            }

            return $this->gambar;
        }

        return route('products.image', 'lele.png');
    }

    public function rwStocks(): HasMany
    {
        return $this->hasMany(RwStock::class, 'product_id');
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'product_id');
    }

    public function totalStokTersedia(): float
    {
        return (float) $this->rwStocks()
            ->whereHas('rw', fn ($query) => $query->where('is_active', true))
            ->selectRaw('SUM(stok_kg - stok_dipesan_kg) as total')
            ->value('total') ?? 0.0;
    }
}
