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
        Schema::create('order_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('order_item_id')->constrained('order_items')->cascadeOnDelete();
            $table->foreignId('rw_id')->constrained('rws');
            $table->decimal('jumlah_kg', 10, 2);
            $table->decimal('jarak_km', 8, 2)->default(0.00);
            $table->string('status')->default('DIRESERVASI');
            $table->string('dialokasikan_oleh')->default('sistem');
            $table->foreignId('dialihkan_dari_rw_id')->nullable()->constrained('rws')->nullOnDelete();
            $table->timestamps();

            $table->index(['rw_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_allocations');
    }
};
