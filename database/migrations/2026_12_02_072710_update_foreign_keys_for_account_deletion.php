<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropForeign(['user_id']);
            $table->foreignId('user_id')->nullable()->change();
            $table->foreign('user_id')->references('id')->on('users')->nullOnDelete();
        });

        Schema::table('stock_opnames', function (Blueprint $table): void {
            $table->dropForeign(['dilakukan_oleh']);
            $table->foreignId('dilakukan_oleh')->nullable()->change();
            $table->foreign('dilakukan_oleh')->references('id')->on('users')->nullOnDelete();
        });

        Schema::table('order_allocations', function (Blueprint $table): void {
            $table->dropForeign(['rw_id']);
            $table->foreignId('rw_id')->nullable()->change();
            $table->foreign('rw_id')->references('id')->on('rws')->nullOnDelete();
        });

        Schema::table('pickup_logs', function (Blueprint $table): void {
            $table->dropForeign(['dari_rw_id']);
            $table->dropForeign(['ke_rw_id']);
            $table->dropForeign(['dilakukan_oleh']);

            $table->foreignId('dari_rw_id')->nullable()->change();
            $table->foreignId('ke_rw_id')->nullable()->change();
            $table->foreignId('dilakukan_oleh')->nullable()->change();

            $table->foreign('dari_rw_id')->references('id')->on('rws')->nullOnDelete();
            $table->foreign('ke_rw_id')->references('id')->on('rws')->nullOnDelete();
            $table->foreign('dilakukan_oleh')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('pickup_logs', function (Blueprint $table): void {
            $table->dropForeign(['dari_rw_id']);
            $table->dropForeign(['ke_rw_id']);
            $table->dropForeign(['dilakukan_oleh']);

            $table->foreignId('dari_rw_id')->nullable(false)->change();
            $table->foreignId('ke_rw_id')->nullable(false)->change();
            $table->foreignId('dilakukan_oleh')->nullable(false)->change();

            $table->foreign('dari_rw_id')->references('id')->on('rws');
            $table->foreign('ke_rw_id')->references('id')->on('rws');
            $table->foreign('dilakukan_oleh')->references('id')->on('users');
        });

        Schema::table('order_allocations', function (Blueprint $table): void {
            $table->dropForeign(['rw_id']);
            $table->foreignId('rw_id')->nullable(false)->change();
            $table->foreign('rw_id')->references('id')->on('rws');
        });

        Schema::table('stock_opnames', function (Blueprint $table): void {
            $table->dropForeign(['dilakukan_oleh']);
            $table->foreignId('dilakukan_oleh')->nullable(false)->change();
            $table->foreign('dilakukan_oleh')->references('id')->on('users');
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->dropForeign(['user_id']);
            $table->foreignId('user_id')->nullable(false)->change();
            $table->foreign('user_id')->references('id')->on('users');
        });
    }
};
