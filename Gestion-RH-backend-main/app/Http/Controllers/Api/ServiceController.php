<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index()
    {
        return response()->json(Service::with('division')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_division'  => 'required|exists:divisions,id',
            'nom_service'  => 'required|string|max:150',
            'abreviation'  => 'nullable|string|max:20',
        ]);

        $service = Service::create($validated);
        return response()->json($service->load('division'), 201);
    }

    public function show(Service $service)
    {
        return response()->json($service->load('division'));
    }

    public function update(Request $request, Service $service)
    {
        $validated = $request->validate([
            'id_division'  => 'required|exists:divisions,id',
            'nom_service'  => 'required|string|max:150',
            'abreviation'  => 'nullable|string|max:20',
        ]);

        $service->update($validated);
        return response()->json($service->load('division'));
    }

    public function destroy(Service $service)
    {
        $service->delete();
        return response()->json(['message' => 'Service supprimé'], 200);
    }
}