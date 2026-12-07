<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notation;
use Illuminate\Http\Request;

class NotationController extends Controller
{
    public function index()
    {
        return response()->json(Notation::with('employee')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_employee' => 'required|exists:employees,id',
            'annee'       => 'required|digits:4|integer',
            'note'        => 'required|numeric|min:0|max:20',
        ]);

        // Vérifie qu'il n'y a pas déjà une note pour cet employé cette année
        $exists = Notation::where('id_employee', $validated['id_employee'])
                          ->where('annee', $validated['annee'])
                          ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Une note existe déjà pour cet employé pour cette année.'
            ], 422);
        }

        $notation = Notation::create($validated);
        return response()->json($notation->load('employee'), 201);
    }

    public function show(Notation $notation)
    {
        return response()->json($notation->load('employee'));
    }

    public function update(Request $request, Notation $notation)
    {
        $validated = $request->validate([
            'note' => 'required|numeric|min:0|max:20',
        ]);

        $notation->update($validated);
        return response()->json($notation);
    }

    public function destroy(Notation $notation)
    {
        $notation->delete();
        return response()->json(['message' => 'Notation supprimée'], 200);
    }
}