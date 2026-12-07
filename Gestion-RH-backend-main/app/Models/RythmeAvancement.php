<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RythmeAvancement extends Model
{
    protected $table = 'rythmes_avancement';

    protected $fillable = [
        'type_cadre',
        'grade',
        'echelon_de',
        'echelon_a',
        'note_min',
        'note_max',
        'duree_mois',
    ];

    public static function getDuree(
        string $typeCadre,
        string $grade,
        int $echelonActuel,
        float $note
    ): ?int {
        $rythme = self::where('type_cadre', $typeCadre)
            ->where('grade', $grade)
            ->where('echelon_de', $echelonActuel)
            ->where('note_min', '<=', $note)
            ->where('note_max', '>=', $note)
            ->first();

        return $rythme?->duree_mois;
    }
}