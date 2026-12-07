<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grade;
use Illuminate\Http\Request;

class GradeController extends Controller
{
    public function index()
    {
        return response()->json(Grade::with('cadre')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_cadre'        => 'required|exists:cadres,id',
            'intitule_grade'  => 'required|string|max:150',
            'annees_requises' => 'required|integer|min:1',
            'type_cadre'      => 'required|in:interministeriel,ingenieur,administratif_interieur',
            'echelon_max'     => 'required|integer|min:1|max:13',
        ]);

        return response()->json(Grade::create($validated)->load('cadre'), 201);
    }

    public function show(Grade $grade)
    {
        return response()->json($grade->load('cadre'));
    }

    public function update(Request $request, Grade $grade)
    {
        $validated = $request->validate([
            'id_cadre'        => 'required|exists:cadres,id',
            'intitule_grade'  => 'required|string|max:150',
            'annees_requises' => 'required|integer|min:1',
            'type_cadre'      => 'required|in:interministeriel,ingenieur,administratif_interieur',
            'echelon_max'     => 'required|integer|min:1|max:13',
        ]);

        $grade->update($validated);
        return response()->json($grade->load('cadre'));
    }

    public function destroy(Grade $grade)
    {
        $grade->delete();
        return response()->json(['message' => 'Grade supprimé'], 200);
    }
}