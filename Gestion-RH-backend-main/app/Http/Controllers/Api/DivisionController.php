<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Division;
use Illuminate\Http\Request;

class DivisionController extends Controller
{
    public function index()
    {
        return response()->json(Division::with('services')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom_division' => 'required|string|max:150',
            'abreviation'  => 'nullable|string|max:20',
        ]);

        $division = Division::create($validated);
        return response()->json($division, 201);
    }

    public function show(Division $division)
    {
        return response()->json($division->load('services'));
    }

    public function update(Request $request, Division $division)
    {
        $validated = $request->validate([
            'nom_division' => 'required|string|max:150',
            'abreviation'  => 'nullable|string|max:20',
        ]);

        $division->update($validated);
        return response()->json($division);
    }

    public function destroy(Division $division)
    {
        $division->delete();
        return response()->json(['message' => 'Division supprimée'], 200);
    }
}