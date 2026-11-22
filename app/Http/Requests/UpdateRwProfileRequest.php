<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateRwProfileRequest extends FormRequest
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
            'nama' => ['required', 'string', 'max:255'],
            'alamat' => ['required', 'string', 'max:500'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'kontak' => ['required', 'string', 'max:50'],
            'jam_buka' => ['required', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
            'jam_tutup' => ['required', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
            'deskripsi' => ['nullable', 'string', 'max:1000'],
            'nama_bank' => ['nullable', 'string', 'max:50'],
            'nomor_rekening' => ['nullable', 'string', 'max:50'],
            'atas_nama_rekening' => ['nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'jam_buka.regex' => 'Format jam buka harus berupa waktu yang valid (contoh: 08:00).',
            'jam_tutup.regex' => 'Format jam tutup harus berupa waktu yang valid (contoh: 17:00).',
        ];
    }
}
