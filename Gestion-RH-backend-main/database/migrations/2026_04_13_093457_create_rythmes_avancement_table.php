<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rythmes_avancement', function (Blueprint $table) {
            $table->id();
            $table->enum('type_cadre', [
                'interministeriel',
                'ingenieur',
                'administratif_interieur'
            ]);
            $table->string('grade', 50)->default('1er_grade');

            $table->unsignedTinyInteger('echelon_de');
            $table->unsignedTinyInteger('echelon_a');

            // Plage de notes
            $table->decimal('note_min', 4, 2);
            $table->decimal('note_max', 4, 2);

            // Durée en mois
            $table->unsignedSmallInteger('duree_mois');

            $table->timestamps();

            // Index unique pour éviter les doublons
            $table->unique([
                'type_cadre',
                'grade',
                'echelon_de',
                'note_min',
                'note_max'
            ], 'unique_rythme');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rythmes_avancement');
    }
};