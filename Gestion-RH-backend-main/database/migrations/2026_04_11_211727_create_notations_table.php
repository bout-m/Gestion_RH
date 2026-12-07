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
        Schema::create('notations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_employee')
                ->constrained('employees')
                ->onDelete('cascade'); //ila msse7na xi employee mn base de donne gaa3 les notes dyalo ghadi itms7oo
            $table->year('annee');
            $table->decimal('note', 4, 2);
            $table->unique(['id_employee', 'annee']); // une note par an
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notations');
    }
};
