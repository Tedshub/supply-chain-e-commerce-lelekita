<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     * Dinonaktifkan: pendaftaran akun dilakukan oleh Superadmin.
     */
    /*
    public function create(Request $request): Response
    {
        $roleAwal = $request->query('role', 'pembeli');

        return Inertia::render('Auth/Register', [
            'initialRole' => in_array($roleAwal, ['pembeli', 'admin_rw']) ? $roleAwal : 'pembeli',
        ]);
    }
    */

    /**
     * Handle an incoming registration request.
     * Dinonaktifkan: pendaftaran akun dilakukan oleh Superadmin.
     *
     * @throws ValidationException
     */
    /*
    public function store(Request $request): RedirectResponse
    {
        $tipeAkun = $request->input('tipe_akun', 'pembeli');

        if ($tipeAkun === 'admin_rw') {
            $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
                'password' => ['required', 'confirmed', Rules\Password::defaults()],
                'no_hp' => 'required|string|max:30',
                'nama_rw' => 'required|string|max:255',
                'alamat_rw' => 'required|string|max:500',
                'jam_buka' => 'nullable|regex:/^\d{2}:\d{2}(:\d{2})?$/',
                'jam_tutup' => 'nullable|regex:/^\d{2}:\d{2}(:\d{2})?$/',
                'latitude' => 'nullable|numeric|between:-90,90',
                'longitude' => 'nullable|numeric|between:-180,180',
            ]);

            $user = DB::transaction(function () use ($request) {
                $rwBaru = Rw::create([
                    'nama' => $request->nama_rw,
                    'alamat' => $request->alamat_rw,
                    'latitude' => $request->latitude ?? -6.2088,
                    'longitude' => $request->longitude ?? 106.8456,
                    'is_active' => true,
                    'kontak' => $request->no_hp,
                    'jam_buka' => $request->jam_buka ?: '08:00:00',
                    'jam_tutup' => $request->jam_tutup ?: '17:00:00',
                ]);

                // Inisialisasi stok awal 0 kg untuk semua produk aktif
                $daftarProduk = Product::where('is_active', true)->get();
                foreach ($daftarProduk as $produk) {
                    RwStock::firstOrCreate(
                        ['rw_id' => $rwBaru->id, 'product_id' => $produk->id],
                        ['stok_kg' => 0.0, 'stok_dipesan_kg' => 0.0]
                    );
                }

                return User::create([
                    'name' => $request->name,
                    'email' => $request->email,
                    'password' => Hash::make($request->password),
                    'role' => UserRole::Admin,
                    'rw_id' => $rwBaru->id,
                    'no_hp' => $request->no_hp,
                    'alamat' => $request->alamat_rw,
                    'latitude' => $rwBaru->latitude,
                    'longitude' => $rwBaru->longitude,
                ]);
            });

            event(new Registered($user));
            Auth::login($user);

            return redirect(route('dashboard', absolute: false))->with('success', 'Akun Pengelola RW berhasil didaftarkan! Selamat datang di panel LeleKita.');
        }

        // Default: Pendaftaran Pembeli
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'no_hp' => 'nullable|string|max:30',
            'alamat' => 'nullable|string|max:500',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => UserRole::User,
            'no_hp' => $request->no_hp,
            'alamat' => $request->alamat,
        ]);

        event(new Registered($user));
        Auth::login($user);

        return redirect(route('dashboard', absolute: false))->with('success', 'Pendaftaran berhasil! Selamat berbelanja lele segar.');
    }
    */
}
