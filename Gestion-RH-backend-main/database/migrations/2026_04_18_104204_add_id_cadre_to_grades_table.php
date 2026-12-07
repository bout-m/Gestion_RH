<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->foreignId('id_cadre')
                  ->after('id')
                  ->constrained('cadres')
                  ->onDelete('restrict');
        });
    }

    public function down(): void
    {
        Schema::table('grades', function (Blueprint $table) {
            $table->dropForeign(['id_cadre']);
            $table->dropColumn('id_cadre');
        });
    }
};