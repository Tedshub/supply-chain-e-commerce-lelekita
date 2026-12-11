<?php

namespace App\Services;

use App\Enums\AllocationStatus;
use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DeleteUserService
{
    public function __construct(
        protected AlokasiStokService $alokasiStokService
    ) {}

    /**
     * Menghapus akun user dengan aman serta memindahkan pesanan terkait ke kategori Dibatalkan / Refund.
     */
    public function delete(User $user): void
    {
        DB::transaction(function () use ($user): void {
            if ($user->role === UserRole::User) {
                $orders = Order::where('user_id', $user->id)
                    ->with(['allocations.orderItem', 'payment'])
                    ->get();

                foreach ($orders as $order) {
                    $this->alokasiStokService->rilisReservasi($order, 'Akun pembeli telah dihapus');

                    $order->allocations()
                        ->whereNotIn('status', [AllocationStatus::Dibatalkan->value, AllocationStatus::Dirilis->value])
                        ->update(['status' => AllocationStatus::Dibatalkan->value]);

                    $order->markAsDibatalkan();

                    if (
                        $order->payment &&
                        in_array($order->payment->status, [PaymentStatus::Pending, PaymentStatus::MenungguKonfirmasi], true)
                    ) {
                        $order->payment->update(['status' => PaymentStatus::Cancel]);
                    }
                }
            }

            $rw = $user->role === UserRole::Admin ? $user->rw : null;

            $user->delete();

            if ($rw !== null && ! User::where('rw_id', $rw->id)->exists()) {
                $allocations = OrderAllocation::where('rw_id', $rw->id)
                    ->with('order.payment')
                    ->get();

                foreach ($allocations as $allocation) {
                    $allocation->update(['status' => AllocationStatus::Dibatalkan]);

                    if ($allocation->order) {
                        $allocation->order->markAsDibatalkan();

                        if (
                            $allocation->order->payment &&
                            in_array($allocation->order->payment->status, [PaymentStatus::Pending, PaymentStatus::MenungguKonfirmasi], true)
                        ) {
                            $allocation->order->payment->update(['status' => PaymentStatus::Cancel]);
                        }
                    }
                }

                $rw->stocks()->delete();
                $rw->stockOpnames()->delete();
                $rw->stockMovements()->delete();
                $rw->delete();
            }
        });
    }
}
