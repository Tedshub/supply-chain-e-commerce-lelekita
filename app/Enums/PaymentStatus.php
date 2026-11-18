<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Pending = 'PENDING';
    case Settlement = 'SETTLEMENT';
    case Deny = 'DENY';
    case Cancel = 'CANCEL';
    case Expire = 'EXPIRE';
    case Refund = 'REFUND';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu Pembayaran',
            self::Settlement => 'Berhasil (Settlement)',
            self::Deny => 'Ditolak (Deny)',
            self::Cancel => 'Dibatalkan',
            self::Expire => 'Kedaluwarsa',
            self::Refund => 'Dikembalikan (Refund)',
        };
    }
}
