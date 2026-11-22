<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class PaymentProofController extends Controller
{
    /**
     * Tampilkan atau streaming file bukti transfer pembayaran secara privat dan aman.
     */
    public function show(Request $request, Payment $payment, ?string $filename = null): Response
    {
        $this->authorizeAccess($request, $payment);

        abort_unless($payment->bukti_transfer, 404, 'Bukti transfer belum diunggah.');

        $displayFilename = $filename ?: basename($payment->bukti_transfer);

        if (Storage::disk('local')->exists($payment->bukti_transfer)) {
            return Storage::disk('local')->response($payment->bukti_transfer, $displayFilename);
        }

        if (Storage::disk('public')->exists($payment->bukti_transfer)) {
            return Storage::disk('public')->response($payment->bukti_transfer, $displayFilename);
        }

        abort(404, 'File bukti transfer tidak ditemukan di penyimpanan server.');
    }

    /**
     * Tampilkan atau streaming file bukti refund pembayaran oleh Admin RW.
     */
    public function showRefund(Request $request, Payment $payment, ?string $filename = null): Response
    {
        $this->authorizeAccess($request, $payment);

        abort_unless($payment->bukti_refund, 404, 'Bukti refund belum diunggah.');

        $displayFilename = $filename ?: basename($payment->bukti_refund);

        if (Storage::disk('local')->exists($payment->bukti_refund)) {
            return Storage::disk('local')->response($payment->bukti_refund, $displayFilename);
        }

        if (Storage::disk('public')->exists($payment->bukti_refund)) {
            return Storage::disk('public')->response($payment->bukti_refund, $displayFilename);
        }

        abort(404, 'File bukti refund tidak ditemukan di penyimpanan server.');
    }

    protected function authorizeAccess(Request $request, Payment $payment): void
    {
        $user = $request->user();
        $order = $payment->order;

        if ($user->role === UserRole::Superadmin) {
            return;
        }

        if ($user->role === UserRole::Admin) {
            $hasAccess = false;
            if ($user->rw_id && $payment->rw_id === $user->rw_id) {
                $hasAccess = true;
            } elseif ($order && $user->rw_id) {
                $hasAccess = $order->allocations()->where('rw_id', $user->rw_id)->exists();
            }

            abort_unless($hasAccess, 403, 'Anda tidak memiliki hak akses untuk melihat file ini.');

            return;
        }

        abort_unless($order && $order->user_id === $user->id, 403, 'Anda tidak memiliki hak akses untuk melihat file ini.');
    }
}
