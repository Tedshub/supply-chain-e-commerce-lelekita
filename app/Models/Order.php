<?php

namespace App\Models;

use App\Enums\AllocationStatus;
use App\Enums\OrderStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'kode_pesanan',
        'latitude',
        'longitude',
        'alamat_snapshot',
        'total_harga',
        'status',
        'catatan',
        'expired_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'latitude' => 'float',
            'longitude' => 'float',
            'total_harga' => 'integer',
            'expired_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(OrderAllocation::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function markAsDibayar(): void
    {
        if ($this->status === OrderStatus::MenungguPembayaran) {
            $this->update(['status' => OrderStatus::Dibayar]);
        }
    }

    public function markAsSiapDiambil(): void
    {
        if ($this->status === OrderStatus::Dibayar) {
            $this->update(['status' => OrderStatus::SiapDiambil]);
        }
    }

    public function checkAndMarkAsSelesai(): void
    {
        // Pesanan selesai jika SEMUA alokasi berstatus DIAMBIL
        $totalAlokasi = $this->allocations()->count();
        $totalDiambil = $this->allocations()->where('status', AllocationStatus::Diambil)->count();

        if ($totalAlokasi > 0 && $totalAlokasi === $totalDiambil) {
            $this->update(['status' => OrderStatus::Selesai]);
        }
    }

    public function markAsKedaluwarsa(): void
    {
        if ($this->status === OrderStatus::MenungguPembayaran) {
            $this->update(['status' => OrderStatus::Kedaluwarsa]);
        }
    }

    public function markAsDibatalkan(): void
    {
        if (in_array($this->status, [OrderStatus::MenungguPembayaran, OrderStatus::Dibayar])) {
            $this->update(['status' => OrderStatus::Dibatalkan]);
        }
    }
}
