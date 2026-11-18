<?php

namespace App\Enums;

enum AllocationStatus: string
{
    case Direservasi = 'DIRESERVASI';
    case SiapDiambil = 'SIAP_DIAMBIL';
    case Diambil = 'DIAMBIL';
    case Dirilis = 'DIRILIS';

    public function label(): string
    {
        return match ($this) {
            self::Direservasi => 'Direservasi',
            self::SiapDiambil => 'Siap Diambil',
            self::Diambil => 'Sudah Diambil',
            self::Dirilis => 'Dirilis / Dibatalkan',
        };
    }
}
