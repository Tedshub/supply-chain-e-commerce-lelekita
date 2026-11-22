<?php

namespace App\Enums;

enum AllocationStatus: string
{
    case Direservasi = 'DIRESERVASI';
    case Dialihkan = 'DIALIHKAN';
    case SiapDiambil = 'SIAP_DIAMBIL';
    case Diambil = 'DIAMBIL';
    case Dibatalkan = 'DIBATALKAN';
    case Dirilis = 'DIRILIS';

    public function label(): string
    {
        return match ($this) {
            self::Direservasi => 'Direservasi',
            self::Dialihkan => 'Dialihkan',
            self::SiapDiambil => 'Siap Diambil',
            self::Diambil => 'Sudah Diambil',
            self::Dibatalkan => 'Dibatalkan',
            self::Dirilis => 'Dirilis / Dibatalkan',
        };
    }
}
