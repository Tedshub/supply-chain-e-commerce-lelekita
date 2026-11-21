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
        Schema::table('rws', function (Blueprint $table) {
            $table->string('nama_bank', 50)->nullable()->after('deskripsi');
            $table->string('nomor_rekening', 50)->nullable()->after('nama_bank');
            $table->string('atas_nama_rekening', 100)->nullable()->after('nomor_rekening');
            $table->string('midtrans_merchant_id', 100)->nullable()->after('atas_nama_rekening');
            $table->string('midtrans_client_key', 255)->nullable()->after('midtrans_merchant_id');
            $table->string('midtrans_server_key', 255)->nullable()->after('midtrans_client_key');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('rw_id')->nullable()->after('order_id')->constrained('rws')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['rw_id']);
            $table->dropColumn('rw_id');
        });

        Schema::table('rws', function (Blueprint $table) {
            $table->dropColumn([
                'nama_bank',
                'nomor_rekening',
                'atas_nama_rekening',
                'midtrans_merchant_id',
                'midtrans_client_key',
                'midtrans_server_key',
            ]);
        });
    }
};
