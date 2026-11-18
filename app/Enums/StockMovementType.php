<?php

namespace App\Enums;

enum StockMovementType: string
{
    case Opname = 'opname';
    case Reservasi = 'reservasi';
    case Rilis = 'rilis';
    case Keluar = 'keluar';
    case Transfer = 'transfer';

    public function label(): string
    {
        return match ($this) {
            self::Opname => 'Stock Opname',
            self::Reservasi => 'Reservasi Pesanan',
            self::Rilis => 'Rilis Reservasi',
            self::Keluar => 'Pengambilan Pesanan',
            self::Transfer => 'Pengalihan Lokasi RW',
        };
    }
}
