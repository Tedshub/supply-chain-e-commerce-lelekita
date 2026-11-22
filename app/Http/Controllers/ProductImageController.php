<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class ProductImageController extends Controller
{
    /**
     * Tampilkan atau streaming file gambar produk lele dari penyimpanan privat.
     */
    public function show(string $filename): Response
    {
        $filename = basename($filename);
        $path = "products/{$filename}";

        if (Storage::disk('local')->exists($path)) {
            return Storage::disk('local')->response($path);
        }

        if (file_exists(public_path('lele.png'))) {
            return response()->file(public_path('lele.png'));
        }

        abort(404, 'Gambar produk tidak ditemukan.');
    }
}
