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
    Schema::create('employees', function (Blueprint $table) {
        $table->id();
        $table->string('matricule', 30)->unique();
        $table->string('cin', 20)->unique();
        $table->string('fullname', 200);
        $table->enum('sexe', ['M', 'F']);
        $table->date('date_naissance');
        $table->date('date_recrutement');
        $table->foreignId('id_service')
              ->constrained('services')
              ->onDelete('restrict');
        $table->foreignId('id_cadre')
              ->constrained('cadres')
              ->onDelete('restrict');
        $table->foreignId('id_grade')
              ->constrained('grades')
              ->onDelete('restrict');
        $table->unsignedTinyInteger('echelon_actuel')->default(1);
        $table->date('date_effet_grade');
        $table->date('date_effet_echelon');
        $table->string('imputation_budgetaire', 100)->nullable();
        $table->string('email', 150)->nullable();
        $table->string('tel', 20)->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
