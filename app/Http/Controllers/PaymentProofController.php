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
        $user = $request->user();
        $order = $payment->order;

        // Otorisasi: Superadmin, Admin RW terkait, atau Pembeli pemilik pesanan
        if ($user->role === UserRole::Superadmin) {
            // Superadmin memiliki akses ke semua bukti pembayaran
        } elseif ($user->role === UserRole::Admin) {
            $hasAccess = false;
            if ($user->rw_id && $payment->rw_id === $user->rw_id) {
                $hasAccess = true;
            } elseif ($order && $user->rw_id) {
                $hasAccess = $order->allocations()->where('rw_id', $user->rw_id)->exists();
            }

            abort_unless($hasAccess, 403, 'Anda tidak memiliki hak akses untuk melihat bukti transfer ini.');
        } else {
            abort_unless($order && $order->user_id === $user->id, 403, 'Anda tidak memiliki hak akses untuk melihat bukti transfer ini.');
        }

        abort_unless($payment->bukti_transfer, 404, 'Bukti transfer belum diunggah.');

        $displayFilename = $filename ?: basename($payment->bukti_transfer);

        // Cari file di disk privat 'local' (storage/app/private)
        if (Storage::disk('local')->exists($payment->bukti_transfer)) {
            return Storage::disk('local')->response($payment->bukti_transfer, $displayFilename);
        }

        // Fallback backward compatibility jika file lama pernah tersimpan di disk 'public'
        if (Storage::disk('public')->exists($payment->bukti_transfer)) {
            return Storage::disk('public')->response($payment->bukti_transfer, $displayFilename);
        }

        abort(404, 'File bukti transfer tidak ditemukan di penyimpanan server.');
    }
}
