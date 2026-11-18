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
        Schema::create('pickup_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_allocation_id')->constrained('order_allocations')->cascadeOnDelete();
            $table->foreignId('dari_rw_id')->constrained('rws');
            $table->foreignId('ke_rw_id')->constrained('rws');
            $table->text('alasan');
            $table->foreignId('dilakukan_oleh')->constrained('users');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pickup_logs');
    }
};
