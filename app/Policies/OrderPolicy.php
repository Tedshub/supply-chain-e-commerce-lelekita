<?php

namespace App\Policies;

use App\Enums\OrderStatus;
use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    /**
     * Tentukan apakah user boleh melihat detail pesanan.
     */
    public function view(User $user, Order $order): bool
    {
        if ($user->isSuperadmin()) {
            return true;
        }

        if ($user->isUser()) {
            return $user->id === $order->user_id;
        }

        if ($user->isAdmin() && $user->rw_id) {
            // Admin RW boleh melihat pesanan jika ada alokasi lele dari RW-nya
            return $order->allocations()->where('rw_id', $user->rw_id)->exists();
        }

        return false;
    }

    /**
     * Pembeli boleh membatalkan pesanannya jika statusnya masih MENUNGGU_PEMBAYARAN.
     */
    public function cancel(User $user, Order $order): bool
    {
        if ($user->isSuperadmin()) {
            return true;
        }

        return $user->id === $order->user_id && $order->status === OrderStatus::MenungguPembayaran;
    }
}
