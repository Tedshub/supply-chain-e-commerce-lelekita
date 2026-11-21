<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'rw_id',
        'midtrans_order_id',
        'snap_token',
        'metode',
        'bukti_transfer',
        'catatan_admin',
        'dikonfirmasi_oleh',
        'dikonfirmasi_pada',
        'gross_amount',
        'status',
        'payload_notifikasi',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => PaymentStatus::class,
            'gross_amount' => 'integer',
            'payload_notifikasi' => 'array',
            'paid_at' => 'datetime',
            'dikonfirmasi_pada' => 'datetime',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function rw(): BelongsTo
    {
        return $this->belongsTo(Rw::class);
    }

    public function dikonfirmasiOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dikonfirmasi_oleh');
    }
}
