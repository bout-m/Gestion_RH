<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cadre;
use Illuminate\Http\Request;

class CadreController extends Controller
{
    public function index()
    {
        return response()->json(Cadre::with('grades')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'intitule_cadre' => 'required|string|max:150',
            'famille_grade'  => 'nullable|string|max:100',
        ]);

        return response()->json(Cadre::create($validated), 201);
    }

    public function show(Cadre $cadre)
    {
        return response()->json($cadre->load('grades'));
    }

    public function update(Request $request, Cadre $cadre)
    {
        $validated = $request->validate([
            'intitule_cadre' => 'required|string|max:150',
            'famille_grade'  => 'nullable|string|max:100',
        ]);

        $cadre->update($validated);
        return response()->json($cadre);
    }

    public function destroy(Cadre $cadre)
    {
        $cadre->delete();
        return response()->json(['message' => 'Cadre supprimé'], 200);
    }
}