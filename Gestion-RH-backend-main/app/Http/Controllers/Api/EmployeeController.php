<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function index()
    {
        $employees = Employee::with(['service.division', 'cadre', 'grade', 'notations'])
            ->get()
            ->map(function ($e) {
                return array_merge($e->toArray(), [
                    'derniere_note'      => $e->derniere_note,
                    'duree_requise'      => $e->duree_requise,
                    'mois_ecoule'        => $e->mois_ecoule,
                    'est_eligible'       => $e->est_eligible_echelon,
                    'mois_restants'      => $e->mois_restants,
                ]);
            });

        return response()->json($employees);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'matricule'             => 'required|string|max:30|unique:employees',
            'cin'                   => 'required|string|max:20|unique:employees',
            'fullname'              => 'required|string|max:200',
            'sexe'                  => 'required|in:M,F',
            'date_naissance'        => 'required|date',
            'date_recrutement'      => 'required|date',
            'id_service'            => 'required|exists:services,id',
            'id_cadre'              => 'required|exists:cadres,id',
            'id_grade'              => 'required|exists:grades,id',
            'echelon_actuel'        => 'required|integer|min:1|max:13',
            'date_effet_grade'      => 'required|date',
            'date_effet_echelon'    => 'required|date',
            'imputation_budgetaire' => 'nullable|string|max:100',
            'email'                 => 'nullable|email|max:150',
            'tel'                   => 'nullable|string|max:20',
        ]);

        $employee = Employee::create($validated);
        return response()->json(
            $employee->load(['service.division', 'cadre', 'grade']),
            201
        );
    }

    public function show(Employee $employee)
    {
        $data = $employee->load(['service.division', 'cadre', 'grade', 'notations', 'promotions']);
        return response()->json(array_merge($data->toArray(), [
            'derniere_note'  => $employee->derniere_note,
            'duree_requise'  => $employee->duree_requise,
            'mois_ecoule'    => $employee->mois_ecoule,
            'est_eligible'   => $employee->est_eligible_echelon,
            'mois_restants'  => $employee->mois_restants,
        ]));
    }

    public function update(Request $request, Employee $employee)
    {
        $validated = $request->validate([
            'matricule'             => 'required|string|max:30|unique:employees,matricule,'.$employee->id,
            'cin'                   => 'required|string|max:20|unique:employees,cin,'.$employee->id,
            'fullname'              => 'required|string|max:200',
            'sexe'                  => 'required|in:M,F',
            'date_naissance'        => 'required|date',
            'date_recrutement'      => 'required|date',
            'id_service'            => 'required|exists:services,id',
            'id_cadre'              => 'required|exists:cadres,id',
            'id_grade'              => 'required|exists:grades,id',
            'echelon_actuel'        => 'required|integer|min:1|max:13',
            'date_effet_grade'      => 'required|date',
            'date_effet_echelon'    => 'required|date',
            'imputation_budgetaire' => 'nullable|string|max:100',
            'email'                 => 'nullable|email|max:150',
            'tel'                   => 'nullable|string|max:20',
        ]);

        $employee->update($validated);
        return response()->json($employee->load(['service.division', 'cadre', 'grade']));
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();
        return response()->json(['message' => 'Employé supprimé'], 200);
    }
}