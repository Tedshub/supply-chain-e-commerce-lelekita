<?php

namespace App\Policies;

use App\Models\Rw;
use App\Models\User;

class RwPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Rw $rw): bool
    {
        return true;
    }

    public function update(User $user, Rw $rw): bool
    {
        if ($user->isSuperadmin()) {
            return true;
        }

        return $user->isAdmin() && $user->rw_id === $rw->id;
    }

    public function opname(User $user, Rw $rw): bool
    {
        if ($user->isSuperadmin()) {
            return true;
        }

        return $user->isAdmin() && $user->rw_id === $rw->id;
    }
}
