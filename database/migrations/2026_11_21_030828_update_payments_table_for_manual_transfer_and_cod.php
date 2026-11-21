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
        Schema::table('payments', function (Blueprint $table) {
            $table->string('midtrans_order_id')->nullable()->change();
            $table->string('bukti_transfer')->nullable()->after('metode');
            $table->text('catatan_admin')->nullable()->after('bukti_transfer');
            $table->foreignId('dikonfirmasi_oleh')->nullable()->after('catatan_admin')->constrained('users')->nullOnDelete();
            $table->timestamp('dikonfirmasi_pada')->nullable()->after('dikonfirmasi_oleh');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['dikonfirmasi_oleh']);
            $table->dropColumn([
                'bukti_transfer',
                'catatan_admin',
                'dikonfirmasi_oleh',
                'dikonfirmasi_pada',
            ]);
            $table->string('midtrans_order_id')->nullable(false)->change();
        });
    }
};
