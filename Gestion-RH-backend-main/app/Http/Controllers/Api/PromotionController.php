<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Promotion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PromotionController extends Controller
{
    public function index()
    {
        return response()->json(
            Promotion::with(['employee', 'ancienGrade', 'nouveauGrade'])
                     ->orderBy('date_effet', 'desc')
                     ->get()
        );
    }

    // Valider une promotion d'échelon
    public function promouvoirEchelon(Request $request, Employee $employee)
    {
        if (!$employee->est_eligible_echelon) {
            return response()->json([
                'message' => 'Cet employé n\'est pas encore éligible.',
                'mois_restants' => $employee->mois_restants,
            ], 422);
        }

        DB::transaction(function () use ($employee, $request) {
            // Archiver dans promotions
            Promotion::create([
                'id_employee'     => $employee->id,
                'type_promotion'  => 'Echelon',
                'ancien_echelon'  => $employee->echelon_actuel,
                'ancien_grade_id' => $employee->id_grade,
                'nouveau_echelon' => $employee->echelon_actuel + 1,
                'nouveau_grade_id'=> $employee->id_grade,
                'date_effet'      => $request->date_effet ?? now()->toDateString(),
                'observations'    => $request->observations,
            ]);

            // Mettre à jour le profil de l'employé
            $employee->update([
                'echelon_actuel'     => $employee->echelon_actuel + 1,
                'date_effet_echelon' => $request->date_effet ?? now()->toDateString(),
            ]);
        });

        return response()->json([
            'message'  => 'Promotion d\'échelon validée avec succès.',
            'employee' => $employee->fresh()->load(['grade', 'cadre', 'service']),
        ]);
    }

    // Valider une promotion de grade
    public function promouvoirGrade(Request $request, Employee $employee)
    {
        $validated = $request->validate([
            'nouveau_grade_id' => 'required|exists:grades,id',
            'date_effet'       => 'required|date',
            'observations'     => 'nullable|string',
        ]);

        $calcul = $employee->calculerNouvelEchelonApresProm();

        DB::transaction(function () use ($employee, $validated, $calcul) {
            Promotion::create([
                'id_employee'     => $employee->id,
                'type_promotion'  => 'Grade',
                'ancien_echelon'  => $employee->echelon_actuel,
                'ancien_grade_id' => $employee->id_grade,
                'nouveau_echelon' => $calcul['nouvel_echelon'],
                'nouveau_grade_id'=> $validated['nouveau_grade_id'],
                'date_effet'      => $validated['date_effet'],
                'observations'    => $validated['observations'] ?? null,
            ]);

            // Appliquer la règle : échelon - 1, ancienneté conservée
            $employee->update([
                'id_grade'           => $validated['nouveau_grade_id'],
                'echelon_actuel'     => $calcul['nouvel_echelon'],
                'date_effet_grade'   => $validated['date_effet'],
                // date_effet_echelon conservée (ancienneté conservée)
            ]);
        });

        return response()->json([
            'message'  => 'Promotion de grade validée avec succès.',
            'employee' => $employee->fresh()->load(['grade', 'cadre', 'service']),
        ]);
    }

    public function show(Promotion $promotion)
    {
        return response()->json(
            $promotion->load(['employee', 'ancienGrade', 'nouveauGrade'])
        );
    }
}