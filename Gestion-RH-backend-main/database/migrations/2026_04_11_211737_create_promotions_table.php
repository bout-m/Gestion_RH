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
        Schema::create('promotions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_employee')
                ->constrained('employees')
                ->onDelete('cascade');
            $table->enum('type_promotion', ['Echelon', 'Grade']);
            $table->unsignedTinyInteger('ancien_echelon')->nullable();
            $table->foreignId('ancien_grade_id')
                ->nullable()
                ->constrained('grades')
                ->onDelete('set null');
            $table->unsignedTinyInteger('nouveau_echelon')->nullable();
            $table->foreignId('nouveau_grade_id')
                ->nullable()
                ->constrained('grades')
                ->onDelete('set null');
            $table->date('date_effet');
            $table->text('observations')->nullable();
            $table->timestamps();
        });
    }
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('promotions');
    }
};
