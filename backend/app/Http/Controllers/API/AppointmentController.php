<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Appointment;
use Carbon\Carbon;

class AppointmentController extends Controller
{
    public function index()
    {
        return Appointment::with('child')
            ->orderBy('appointment_date', 'desc')
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'child_id'         => 'required|exists:children,id',
            'appointment_date' => 'required|date',
            'appointment_type' => 'required|string',
            'doctor_name'      => 'nullable|string',
            'location'         => 'nullable|string',
            'status'           => 'sometimes|in:scheduled,completed,missed',
            'notes'            => 'nullable|string',
        ]);

        $appointment = Appointment::create($validated);

        return response()->json($appointment->load('child'), 201);
    }

    public function show(string $id)
    {
        return Appointment::with('child')->findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $appointment = Appointment::findOrFail($id);

        $validated = $request->validate([
            'appointment_date' => 'sometimes|date',
            'appointment_type' => 'sometimes|string',
            'doctor_name'      => 'nullable|string',
            'location'         => 'nullable|string',
            'status'           => 'sometimes|in:scheduled,completed,missed',
            'notes'            => 'nullable|string',
        ]);

        $appointment->update($validated);

        return response()->json($appointment->load('child'));
    }

    public function destroy(string $id)
    {
        Appointment::destroy($id);
        return response()->json(['message' => 'Deleted Successfully']);
    }

    // นัดหมายที่กำลังจะมาถึง
    public function upcoming()
    {
        $appointments = Appointment::with('child')
            ->where('status', 'scheduled')
            ->where('appointment_date', '>=', Carbon::now())
            ->orderBy('appointment_date')
            ->get();

        return response()->json($appointments);
    }

    // นัดหมายของเด็กคนนึง
    public function getByChild($childId)
    {
        $appointments = Appointment::with('child')
            ->where('child_id', $childId)
            ->orderBy('appointment_date', 'desc')
            ->get();

        return response()->json($appointments);
    }
}