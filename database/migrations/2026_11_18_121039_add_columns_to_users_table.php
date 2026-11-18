<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('user')->after('password');
            $table->foreignId('rw_id')->nullable()->after('role')->constrained('rws')->nullOnDelete();
            $table->decimal('latitude', 10, 7)->nullable()->after('rw_id');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');
            $table->text('alamat')->nullable()->after('longitude');
            $table->string('no_hp')->nullable()->after('alamat');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['rw_id']);
            $table->dropColumn(['role', 'rw_id', 'latitude', 'longitude', 'alamat', 'no_hp']);
        });
    }
};
