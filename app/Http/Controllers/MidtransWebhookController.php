<?php

namespace App\Http\Controllers;

use App\Services\MidtransService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function __construct(
        protected MidtransService $midtransService
    ) {}

    public function handle(Request $request): JsonResponse
    {
        $payload = $request->all();
        Log::info('Midtrans Webhook Received', ['payload' => $payload]);

        try {
            $this->midtransService->handleNotification($payload);

            return response()->json(['status' => 'success', 'message' => 'Notification processed successfully']);
        } catch (Exception $e) {
            Log::error('Midtrans Webhook Error: '.$e->getMessage(), ['payload' => $payload]);

            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
    }
}
