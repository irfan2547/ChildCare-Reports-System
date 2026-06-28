<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\ChildController;
use App\Http\Controllers\API\VaccineController;
use App\Http\Controllers\API\UserController;
use App\Http\Controllers\API\GrowthController;
use App\Http\Controllers\API\ReminderController;
use App\Http\Controllers\API\AppointmentController;
use App\Http\Controllers\ParentModelController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {

    Route::apiResource('children', ChildController::class);
    Route::apiResource('parents', ParentModelController::class);
    Route::apiResource('vaccines', VaccineController::class);
    Route::apiResource('users', UserController::class);
    Route::apiResource('appointments', AppointmentController::class);

    // VACCINE ROUTES
    Route::get('children/{childId}/vaccines', [VaccineController::class, 'getChildVaccines']);
    Route::post('child-vaccines', [VaccineController::class, 'recordChildVaccine']);
    Route::put('child-vaccines/{id}', [VaccineController::class, 'updateChildVaccine']);
    Route::get('pending-vaccines', [VaccineController::class, 'getPendingVaccines']);

    // GROWTH ROUTES
    Route::get('growth-records', [GrowthController::class, 'index']);
    Route::get('children/{childId}/growth', [GrowthController::class, 'getByChild']);
    Route::post('growth-records', [GrowthController::class, 'store']);
    Route::put('growth-records/{id}', [GrowthController::class, 'update']);
    Route::delete('growth-records/{id}', [GrowthController::class, 'destroy']);

    // REMINDER ROUTES
    Route::get('reminders/upcoming', [ReminderController::class, 'upcoming']);
    Route::get('reminders/overdue', [ReminderController::class, 'overdue']);
    Route::get('reminders/summary', [ReminderController::class, 'summary']);

    // APPOINTMENT ROUTES
    Route::get('appointments/upcoming', [AppointmentController::class, 'upcoming']);
    Route::get('children/{childId}/appointments', [AppointmentController::class, 'getByChild']);

});