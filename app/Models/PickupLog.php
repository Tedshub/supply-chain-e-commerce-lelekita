<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PickupLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_allocation_id',
        'dari_rw_id',
        'ke_rw_id',
        'alasan',
        'dilakukan_oleh',
    ];

    public function allocation(): BelongsTo
    {
        return $this->belongsTo(OrderAllocation::class, 'order_allocation_id');
    }

    public function dariRw(): BelongsTo
    {
        return $this->belongsTo(Rw::class, 'dari_rw_id');
    }

    public function keRw(): BelongsTo
    {
        return $this->belongsTo(Rw::class, 'ke_rw_id');
    }

    public function dilakukanOleh(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dilakukan_oleh');
    }
}
