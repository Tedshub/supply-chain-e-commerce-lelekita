<?php

namespace App\Models;

use App\Enums\AllocationStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrderAllocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'order_item_id',
        'rw_id',
        'jumlah_kg',
        'jarak_km',
        'status',
        'dialokasikan_oleh',
        'dialihkan_dari_rw_id',
    ];

    protected function casts(): array
    {
        return [
            'status' => AllocationStatus::class,
            'jumlah_kg' => 'float',
            'jarak_km' => 'float',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class, 'rw_id');
    }

    public function dialihkanDariRw(): BelongsTo
    {
        return $this->belongsTo(Rw::class, 'dialihkan_dari_rw_id');
    }

    public function pickupLogs(): HasMany
    {
        return $this->hasMany(PickupLog::class);
    }

    public function markAsSiapDiambil(): void
    {
        if ($this->status === AllocationStatus::Direservasi) {
            $this->update(['status' => AllocationStatus::SiapDiambil]);
        }
    }

    public function canBeShifted(): bool
    {
        return ! in_array($this->status, [AllocationStatus::Diambil, AllocationStatus::Dirilis]);
    }
}
