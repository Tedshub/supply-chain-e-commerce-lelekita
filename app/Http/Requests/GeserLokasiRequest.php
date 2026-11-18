<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class GeserLokasiRequest extends FormRequest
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
            'rw_tujuan_id' => ['required', 'integer', 'exists:rws,id'],
            'alasan' => ['required', 'string', 'min:5', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'rw_tujuan_id.required' => 'Pilih RW tujuan pengalihan lokasi.',
            'alasan.required' => 'Alasan pengalihan lokasi wajib diisi.',
            'alasan.min' => 'Alasan pengalihan minimal 5 karakter.',
        ];
    }
}
