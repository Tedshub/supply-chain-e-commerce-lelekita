<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DeleteUserService
{
    /**
     * Menghapus akun user dengan aman sambil menjaga integritas riwayat pesanan.
     */
    public function delete(User $user): void
    {
        DB::transaction(function () use ($user): void {
            $rw = $user->role === UserRole::Admin ? $user->rw : null;

            $user->delete();

            if ($rw !== null && ! User::where('rw_id', $rw->id)->exists()) {
                $rw->stocks()->delete();
                $rw->stockOpnames()->delete();
                $rw->stockMovements()->delete();
                $rw->delete();
            }
        });
    }
}
