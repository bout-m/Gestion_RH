<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Promotion;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $allEmployees = Employee::with([
            'grade', 'cadre', 'service', 'notations'
        ])->get();

        // ── Stats générales ────────────────────────────
        $stats = [
            'total_employes'          => $allEmployees->count(),
            'total_eligibles'         => $allEmployees->filter(fn($e) => $e->est_eligible_echelon)->count(),
            'promotions_ce_mois'      => Promotion::whereMonth('date_effet', now()->month)
                                                  ->whereYear('date_effet', now()->year)->count(),
            'promotions_cette_annee'  => Promotion::whereYear('date_effet', now()->year)->count(),
        ];

        // ── Éligibles ──────────────────────────────────
        $eligibles = $allEmployees
            ->filter(fn($e) => $e->est_eligible_echelon)
            ->map(fn($e) => [
                'id'             => $e->id,
                'matricule'      => $e->matricule,
                'fullname'       => $e->fullname,
                'grade'          => $e->grade?->intitule_grade,
                'echelon_actuel' => $e->echelon_actuel,
                'derniere_note'  => $e->derniere_note,
                'mois_ecoule'    => $e->mois_ecoule,
                'duree_requise'  => $e->duree_requise,
                'service'        => $e->service?->nom_service,
            ])->values();

        // ── Bientôt éligibles (≤ 3 mois) ──────────────
        $bientotEligibles = $allEmployees
            ->filter(fn($e) => !$e->est_eligible_echelon
                && $e->mois_restants > 0
                && $e->mois_restants <= 3)
            ->map(fn($e) => [
                'id'             => $e->id,
                'matricule'      => $e->matricule,
                'fullname'       => $e->fullname,
                'grade'          => $e->grade?->intitule_grade,
                'echelon_actuel' => $e->echelon_actuel,
                'mois_restants'  => $e->mois_restants,
            ])->values();

        // ── Répartition par Cadre ──────────────────────
        $parCadre = $allEmployees
            ->groupBy(fn($e) => $e->cadre?->intitule_cadre ?? 'Non défini')
            ->map(fn($group, $cadre) => [
                'cadre' => $cadre,
                'total' => $group->count(),
            ])->values();

        // ── Répartition par Sexe ───────────────────────
        $parSexe = [
            ['sexe' => 'Homme', 'total' => $allEmployees->where('sexe', 'M')->count()],
            ['sexe' => 'Femme', 'total' => $allEmployees->where('sexe', 'F')->count()],
        ];

        // ── Répartition par Imputation Budgétaire ──────
        $parBudget = $allEmployees
            ->groupBy(fn($e) => $e->imputation_budgetaire ?? 'Non défini')
            ->map(fn($group, $budget) => [
                'budget' => $budget,
                'total'  => $group->count(),
            ])->values();

        // ── Employés par Service ───────────────────────
        $parService = $allEmployees
            ->groupBy(fn($e) => $e->service?->abreviation ?? $e->service?->nom_service ?? 'N/D')
            ->map(fn($group, $service) => [
                'service'   => $service,
                'total'     => $group->count(),
                'eligibles' => $group->filter(fn($e) => $e->est_eligible_echelon)->count(),
            ])->values();

        // ── Retraite dans 5 ans ────────────────────────
        // Âge de retraite = 63 ans au Maroc (fonction publique)
        $dateLimit = Carbon::today()->addYears(5);
        $retraiteDans5ans = $allEmployees
            ->filter(function($e) use ($dateLimit) {
                if (!$e->date_naissance) return false;
                $ageRetraite = 63;
                $dateRetraite = $e->date_naissance->copy()->addYears($ageRetraite);
                return $dateRetraite->lte($dateLimit) && $dateRetraite->gte(Carbon::today());
            })
            ->map(fn($e) => [
                'id'              => $e->id,
                'matricule'       => $e->matricule,
                'fullname'        => $e->fullname,
                'date_naissance'  => $e->date_naissance?->format('d/m/Y'),
                'age_actuel'      => $e->date_naissance?->age,
                'date_retraite'   => $e->date_naissance?->copy()->addYears(63)->format('d/m/Y'),
                'annees_restantes'=> round(Carbon::today()->diffInMonths(
                    $e->date_naissance?->copy()->addYears(63)
                ) / 12, 1),
                'grade'           => $e->grade?->intitule_grade,
                'service'         => $e->service?->nom_service,
            ])->values();

        // ── Répartition par tranche d'âge ─────────────
        $parAge = [
            'moins_30'  => $allEmployees->filter(fn($e) => $e->date_naissance && $e->date_naissance->age < 30)->count(),
            '30_40'     => $allEmployees->filter(fn($e) => $e->date_naissance && $e->date_naissance->age >= 30 && $e->date_naissance->age < 40)->count(),
            '40_50'     => $allEmployees->filter(fn($e) => $e->date_naissance && $e->date_naissance->age >= 40 && $e->date_naissance->age < 50)->count(),
            '50_60'     => $allEmployees->filter(fn($e) => $e->date_naissance && $e->date_naissance->age >= 50 && $e->date_naissance->age < 60)->count(),
            'plus_60'   => $allEmployees->filter(fn($e) => $e->date_naissance && $e->date_naissance->age >= 60)->count(),
        ];

        return response()->json([
            'stats'               => $stats,
            'eligibles'           => $eligibles,
            'bientot_eligibles'   => $bientotEligibles,
            'par_cadre'           => $parCadre,
            'par_sexe'            => $parSexe,
            'par_budget'          => $parBudget,
            'par_service'         => $parService,
            'retraite_dans_5ans'  => $retraiteDans5ans,
            'par_age'             => $parAge,
        ]);
    }
}