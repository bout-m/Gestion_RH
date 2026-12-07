<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Employee extends Model
{
    protected $fillable = [
        'matricule', 'cin', 'fullname', 'sexe',
        'date_naissance', 'date_recrutement',
        'id_service', 'id_cadre', 'id_grade',
        'echelon_actuel', 'date_effet_grade',
        'date_effet_echelon', 'imputation_budgetaire',
        'email', 'tel',
    ];

    protected $casts = [
        'date_naissance'     => 'date',
        'date_recrutement'   => 'date',
        'date_effet_grade'   => 'date',
        'date_effet_echelon' => 'date',
    ];

    // ── Relations ───────────────────────────────────────────
    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service');
    }

    public function cadre()
    {
        return $this->belongsTo(Cadre::class, 'id_cadre');
    }

    public function grade()
    {
        return $this->belongsTo(Grade::class, 'id_grade');
    }

    public function notations()
    {
        return $this->hasMany(Notation::class, 'id_employee');
    }

    public function promotions()
    {
        return $this->hasMany(Promotion::class, 'id_employee');
    }

    // ── Dernière note ────────────────────────────────────────
    public function getDerniereNoteAttribute(): ?float
    {
        return $this->notations()
                    ->orderBy('annee', 'desc')
                    ->value('note');
    }

    // ── Type de cadre (via grade) ────────────────────────────
    public function getTypeCadreAttribute(): ?string
    {
        return $this->grade?->type_cadre;
    }

    // ── Durée requise en mois selon le tableau officiel ──────
    public function getDureeRequiseAttribute(): ?int
{
    $note      = $this->derniere_note;
    $typeCadre = $this->type_cadre;
    $echelon   = $this->echelon_actuel;

    if (is_null($note) || is_null($typeCadre)) return null;

    // Déterminer la valeur de "grade" selon le type_cadre et l'échelon
    $gradeStr = match($typeCadre) {

        'interministeriel' => $this->determinerGradeIntermin($echelon),

        'ingenieur' => $echelon <= 5 ? '1er_grade' : 'grade_principal',

        'administratif_interieur' => '1er_grade',

        default => '1er_grade',
    };

    return RythmeAvancement::getDuree($typeCadre, $gradeStr, $echelon, $note);
}

private function determinerGradeIntermin(int $echelon): string
{
    // Technicien 1er grade : échelons 10-13
    if ($echelon >= 10) return 'grade_technicien';

    // 2ème grade : échelons 1-9 pour administrateurs
    // On vérifie via l'intitulé du grade
    $intitule = strtolower($this->grade?->intitule_grade ?? '');

    if (str_contains($intitule, '2ème') || str_contains($intitule, '2eme')) {
        return '2eme_grade';
    }

    return '1er_grade';
}

    // ── Mois écoulés depuis le dernier échelon ───────────────
    public function getMoisEcouleAttribute(): int
    {
        if (!$this->date_effet_echelon) return 0;
        return (int) $this->date_effet_echelon
                          ->diffInMonths(Carbon::today());
    }

    // ── Est éligible à avancement d'échelon ? ───────────────
    public function getEstEligibleEchelonAttribute(): bool
    {
        $duree = $this->duree_requise;
        if (is_null($duree)) return false;
        if ($this->echelon_actuel >= ($this->grade?->echelon_max ?? 13)) return false;

        return $this->mois_ecoule >= $duree;
    }

    // ── Mois restants avant éligibilité ─────────────────────
    public function getMoisRestantsAttribute(): int
    {
        if ($this->est_eligible_echelon) return 0;
        $duree = $this->duree_requise ?? 0;
        return max(0, $duree - $this->mois_ecoule);
    }

    // ── Logique promotion de GRADE ───────────────────────────
    // Règle : nouvel échelon = ancien échelon - 1, ancienneté conservée
    public function calculerNouvelEchelonApresProm(): array
    {
        $nouvelEchelon = max(1, $this->echelon_actuel - 1);

        return [
            'nouvel_echelon'      => $nouvelEchelon,
            'anciennete_conservee'=> $this->date_effet_echelon,
        ];
    }

    // ── Scope : tous les éligibles ───────────────────────────
    public function scopeEligibles($query)
    {
        return $query->with(['grade', 'notations'])
                     ->get()
                     ->filter(fn($e) => $e->est_eligible_echelon);
    }
}