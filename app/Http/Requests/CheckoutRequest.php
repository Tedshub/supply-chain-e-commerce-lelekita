<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
            'items.*.rw_id' => ['nullable', 'integer', 'exists:rws,id'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'alamat' => ['required', 'string', 'max:500'],
            'catatan' => ['nullable', 'string', 'max:500'],
            'metode_pembayaran' => ['required', 'string', 'in:TRANSFER,COD'],
            'bukti_transfer' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Keranjang belanja tidak boleh kosong.',
            'latitude.required' => 'Titik lokasi pengambilan wajib ditentukan di peta.',
            'longitude.required' => 'Titik lokasi pengambilan wajib ditentukan di peta.',
            'alamat.required' => 'Alamat lengkap wajib diisi.',
            'metode_pembayaran.required' => 'Pilih metode pembayaran (Transfer Bank atau COD).',
            'metode_pembayaran.in' => 'Metode pembayaran tidak valid.',
            'bukti_transfer.mimes' => 'Bukti pembayaran harus berformat JPG, JPEG, PNG, atau PDF.',
            'bukti_transfer.max' => 'Ukuran file bukti pembayaran maksimal 2 MB.',
        ];
    }
}
