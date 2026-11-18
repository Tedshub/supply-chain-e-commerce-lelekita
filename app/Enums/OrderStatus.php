<?php

namespace App\Enums;

enum OrderStatus: string
{
    case MenungguPembayaran = 'MENUNGGU_PEMBAYARAN';
    case Dibayar = 'DIBAYAR';
    case SiapDiambil = 'SIAP_DIAMBIL';
    case Selesai = 'SELESAI';
    case Kedaluwarsa = 'KEDALUWARSA';
    case Dibatalkan = 'DIBATALKAN';

    public function label(): string
    {
        return match ($this) {
            self::MenungguPembayaran => 'Menunggu Pembayaran',
            self::Dibayar => 'Dibayar',
            self::SiapDiambil => 'Siap Diambil',
            self::Selesai => 'Selesai',
            self::Kedaluwarsa => 'Kedaluwarsa',
            self::Dibatalkan => 'Dibatalkan',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::MenungguPembayaran => 'yellow',
            self::Dibayar => 'blue',
            self::SiapDiambil => 'green',
            self::Selesai => 'emerald',
            self::Kedaluwarsa, self::Dibatalkan => 'red',
        };
    }
}
