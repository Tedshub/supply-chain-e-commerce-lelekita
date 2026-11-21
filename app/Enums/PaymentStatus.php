<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Pending = 'PENDING';
    case MenungguKonfirmasi = 'MENUNGGU_KONFIRMASI';
    case Settlement = 'SETTLEMENT';
    case Deny = 'DENY';
    case Cancel = 'CANCEL';
    case Expire = 'EXPIRE';
    case Refund = 'REFUND';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Menunggu Pembayaran',
            self::MenungguKonfirmasi => 'Menunggu Konfirmasi Admin RW',
            self::Settlement => 'Lunas / Dikonfirmasi',
            self::Deny => 'Ditolak',
            self::Cancel => 'Dibatalkan',
            self::Expire => 'Kedaluwarsa',
            self::Refund => 'Dikembalikan (Refund)',
        };
    }
}
