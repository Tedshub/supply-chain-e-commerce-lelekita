<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateRwProfileRequest;
use App\Http\Resources\RwResource;
use App\Models\Rw;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RwProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();
        $rw = Rw::findOrFail($user->rw_id);

        Gate::authorize('update', $rw);

        return Inertia::render('Admin/ProfilRW', [
            'rw' => new RwResource($rw),
        ]);
    }

    public function update(UpdateRwProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        $rw = Rw::findOrFail($user->rw_id);

        Gate::authorize('update', $rw);

        $validated = $request->validated();
        $rw->update($validated);

        return back()->with('success', 'Profil dan koordinat lokasi RW berhasil diperbarui.');
    }
}
