<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RwStock extends Model
{
    use HasFactory;

    protected $fillable = [
        'rw_id',
        'product_id',
        'stok_kg',
        'stok_dipesan_kg',
    ];

    protected function casts(): array
    {
        return [
            'stok_kg' => 'float',
            'stok_dipesan_kg' => 'float',
        ];
    }

    protected function stokTersedia(): Attribute
    {
        return Attribute::make(
            get: fn (): float => max(0.0, round($this->stok_kg - $this->stok_dipesan_kg, 2))
        );
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class, 'rw_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }
}
