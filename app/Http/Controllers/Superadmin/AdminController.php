<?php

namespace App\Http\Controllers\Superadmin;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Rw;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(): Response
    {
        $daftarAdmin = User::query()
            ->where('role', UserRole::Admin)
            ->with('rw')
            ->orderBy('name')
            ->paginate(20)
            ->through(fn (User $admin) => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'rw_id' => $admin->rw_id,
                'rw' => $admin->rw ? ['id' => $admin->rw->id, 'nama' => $admin->rw->nama] : null,
                'created_at' => $admin->created_at->format('d M Y'),
            ]);

        $daftarRw = Rw::orderBy('nama')->get(['id', 'nama']);

        return Inertia::render('Superadmin/Admin', [
            'admins' => $daftarAdmin,
            'rws' => $daftarRw,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'rw_id' => ['nullable', 'exists:rws,id'],
        ]);

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => UserRole::Admin,
            'rw_id' => $validated['rw_id'] ?? null,
        ]);

        return back()->with('success', 'Admin berhasil ditambahkan.');
    }

    public function update(Request $request, User $admin): RedirectResponse
    {
        $this->authorize('update', $admin);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($admin->id)],
            'rw_id' => ['nullable', 'exists:rws,id'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $data = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'rw_id' => $validated['rw_id'] ?? null,
        ];

        if (! empty($validated['password'])) {
            $data['password'] = Hash::make($validated['password']);
        }

        $admin->update($data);

        return back()->with('success', 'Data admin diperbarui.');
    }

    public function destroy(User $admin): RedirectResponse
    {
        $this->authorize('delete', $admin);

        $admin->delete();

        return back()->with('success', 'Admin dihapus.');
    }
}
