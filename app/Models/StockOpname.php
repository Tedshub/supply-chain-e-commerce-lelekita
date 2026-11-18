<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockOpname extends Model
{
    use HasFactory;

    protected $fillable = [
        'rw_id',
        'product_id',
        'stok_sistem',
        'stok_fisik',
        'selisih',
        'catatan',
        'dilakukan_oleh',
        'tanggal',
    ];

    protected function casts(): array
    {
        return [
            'stok_sistem' => 'float',
            'stok_fisik' => 'float',
            'selisih' => 'float',
            'tanggal' => 'datetime',
        ];
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class, 'rw_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dilakukan_oleh');
    }
}
