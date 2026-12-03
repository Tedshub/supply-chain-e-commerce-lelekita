<?php

namespace App\Http\Controllers\Superadmin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Rw;
use App\Models\RwStock;
use App\Models\User;
use App\Services\DeleteUserService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $users = User::query()
            ->with('rw:id,nama')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($subQuery) use ($search): void {
                    $subQuery->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'role_label' => $user->role->label(),
                'no_hp' => $user->no_hp,
                'alamat' => $user->alamat,
                'rw' => $user->rw ? ['id' => $user->rw->id, 'nama' => $user->rw->nama] : null,
                'created_at' => $user->created_at?->format('d M Y') ?? '-',
            ]);

        return Inertia::render('Superadmin/User', [
            'users' => $users,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', User::class);

        $roleInput = (string) $request->input('role', UserRole::User->value);

        if ($roleInput === UserRole::Admin->value) {
            $validated = $request->validate([
                'role' => ['required', Rule::enum(UserRole::class)],
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
                'password' => ['required', 'confirmed', Rules\Password::defaults()],
                'no_hp' => ['required', 'string', 'max:30'],
                'nama_rw' => ['required', 'string', 'max:255'],
                'alamat_rw' => ['required', 'string', 'max:500'],
                'jam_buka' => ['nullable', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
                'jam_tutup' => ['nullable', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
                'latitude' => ['nullable', 'numeric', 'between:-90,90'],
                'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            ]);

            DB::transaction(function () use ($validated): void {
                $rwBaru = Rw::create([
                    'nama' => $validated['nama_rw'],
                    'alamat' => $validated['alamat_rw'],
                    'latitude' => $validated['latitude'] ?? -6.995549,
                    'longitude' => $validated['longitude'] ?? 110.373614,
                    'is_active' => true,
                    'kontak' => $validated['no_hp'],
                    'jam_buka' => $validated['jam_buka'] ?? '08:00:00',
                    'jam_tutup' => $validated['jam_tutup'] ?? '17:00:00',
                ]);

                $daftarProduk = Product::where('is_active', true)->get();
                foreach ($daftarProduk as $produk) {
                    RwStock::firstOrCreate(
                        ['rw_id' => $rwBaru->id, 'product_id' => $produk->id],
                        ['stok_kg' => 0.0, 'stok_dipesan_kg' => 0.0]
                    );
                }

                User::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'role' => UserRole::Admin,
                    'rw_id' => $rwBaru->id,
                    'no_hp' => $validated['no_hp'],
                    'alamat' => $validated['alamat_rw'],
                    'latitude' => $rwBaru->latitude,
                    'longitude' => $rwBaru->longitude,
                ]);
            });

            return back()->with('success', 'Akun Pengelola RW dan data kolam berhasil ditambahkan.');
        }

        $validated = $request->validate([
            'role' => ['required', Rule::enum(UserRole::class)],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'no_hp' => ['nullable', 'string', 'max:30'],
            'alamat' => ['nullable', 'string', 'max:500'],
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => UserRole::from($validated['role']),
            'no_hp' => $validated['no_hp'] ?? null,
            'alamat' => $validated['alamat'] ?? null,
        ]);

        return back()->with('success', 'Akun user baru berhasil ditambahkan.');
    }

    public function updatePassword(Request $request, User $user): RedirectResponse
    {
        Gate::authorize('update', $user);

        $validated = $request->validate([
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return back()->with('success', "Kata sandi untuk {$user->name} berhasil diperbarui.");
    }

    public function destroy(Request $request, User $user, DeleteUserService $deleteUserService): RedirectResponse
    {
        if ($user->id === $request->user()->id) {
            return back()->with('error', 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif.');
        }

        Gate::authorize('delete', $user);

        $nama = $user->name;
        $deleteUserService->delete($user);

        return back()->with('success', "Akun {$nama} berhasil dihapus.");
    }
}
