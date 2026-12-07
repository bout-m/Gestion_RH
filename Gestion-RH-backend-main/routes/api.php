<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DivisionController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\CadreController;
use App\Http\Controllers\Api\GradeController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\NotationController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AIController;

// Routes publiques (sans authentification)
Route::post('login', [AuthController::class, 'login']);

// Routes protégées
Route::middleware('auth:sanctum')->prefix('v1')->group(function () {

    Route::post('ai/chat', [AIController::class, 'chat']);

    // Auth
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me',      [AuthController::class, 'me']);

    // Dashboard
    Route::get('dashboard', [DashboardController::class, 'index']);

    // CRUD
    Route::apiResource('divisions',  DivisionController::class);
    Route::apiResource('services',   ServiceController::class);
    Route::apiResource('cadres',     CadreController::class);
    Route::apiResource('grades',     GradeController::class);
    Route::apiResource('employees',  EmployeeController::class);
    Route::apiResource('notations',  NotationController::class);

    // Promotions
    Route::get('promotions',              [PromotionController::class, 'index']);
    Route::get('promotions/{promotion}',  [PromotionController::class, 'show']);

    Route::post('employees/{employee}/promouvoir-echelon',
                [PromotionController::class, 'promouvoirEchelon']);
    Route::post('employees/{employee}/promouvoir-grade',
                [PromotionController::class, 'promouvoirGrade']);
});