<?php

namespace App\Policies;

use App\Models\OrderAllocation;
use App\Models\User;

class OrderAllocationPolicy
{
    /**
     * Tentukan apakah user boleh menggeser alokasi ke RW lain.
     */
    public function shift(User $user, OrderAllocation $alokasi): bool
    {
        if ($user->isSuperadmin()) {
            return true;
        }

        return $user->isAdmin() && $user->rw_id === $alokasi->rw_id && $alokasi->canBeShifted();
    }

    /**
     * Tentukan apakah user boleh menandai siap diambil / selesai diambil.
     */
    public function updateStatus(User $user, OrderAllocation $alokasi): bool
    {
        if ($user->isSuperadmin()) {
            return true;
        }

        return $user->isAdmin() && $user->rw_id === $alokasi->rw_id;
    }
}
