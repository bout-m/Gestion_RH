<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->string('intitule_grade');
            $table->enum('type_cadre', [
                'interministeriel',
                'ingenieur',
                'administratif_interieur'
            ])->default('interministeriel');
            $table->unsignedTinyInteger('echelon_max')->default(13);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('grades');
    }
};