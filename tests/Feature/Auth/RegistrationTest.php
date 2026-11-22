<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_new_rw_admins_can_register(): void
    {
        $response = $this->post('/register', [
            'tipe_akun' => 'admin_rw',
            'name' => 'Admin RW Baru',
            'email' => 'admin.rwbaru@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'no_hp' => '081299998888',
            'nama_rw' => 'RW 09 Sukadamai',
            'alamat_rw' => 'Jl. Damai No. 12',
            'jam_buka' => '08:00:00', 'jam_tutup' => '17:00:00',
            'latitude' => -6.2100,
            'longitude' => 106.8500,
        ]);

        $this->assertAuthenticated();
        $this->assertDatabaseHas('rws', [
            'nama' => 'RW 09 Sukadamai',
            'kontak' => '081299998888',
        ]);
        $this->assertDatabaseHas('users', [
            'email' => 'admin.rwbaru@example.com',
            'role' => 'admin',
        ]);
        $response->assertRedirect(route('dashboard', absolute: false));
    }
}
