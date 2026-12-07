<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class AIController extends Controller
{
    public function chat(Request $request)
{
    $request->validate([
        'messages' => 'required|array',
        'system'   => 'nullable|string',
    ]);

    // Préparer les messages avec le system prompt
    $messages = [];
    if ($request->system) {
        $messages[] = [
            'role'    => 'system',
            'content' => $request->system,
        ];
    }
    foreach ($request->messages as $msg) {
        $messages[] = $msg;
    }

    $response = Http::withHeaders([
        'Authorization' => 'Bearer ' . env('GROQ_API_KEY'),
        'Content-Type'  => 'application/json',
    ])->post('https://api.groq.com/openai/v1/chat/completions', [
        'model'      => 'llama-3.3-70b-versatile',
        'max_tokens' => 1000,
        'messages'   => $messages,
    ]);

    if ($response->failed()) {
        return response()->json([
            'error' => 'Erreur API : ' . $response->body()
        ], 500);
    }

    $data = $response->json();

    // Formater la réponse comme Anthropic
    return response()->json([
        'content' => [[
            'type' => 'text',
            'text' => $data['choices'][0]['message']['content'] ?? 'Pas de réponse',
        ]]
    ]);
}
}