<?php

namespace App\Enums;

enum UserRole: string
{
    case User = 'user';
    case Admin = 'admin';
    case Superadmin = 'superadmin';

    public function label(): string
    {
        return match ($this) {
            self::User => 'Pembeli',
            self::Admin => 'Admin RW',
            self::Superadmin => 'Superadmin',
        };
    }
}
