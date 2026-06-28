<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Vaccine;
use App\Models\ChildVaccine;
use App\Models\Child;

class VaccineController extends Controller
{
    // GET ALL VACCINES
    public function index()
    {
        return Vaccine::all();
    }

    // CREATE VACCINE
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'                   => 'required|string',
            'description'            => 'nullable|string',
            'recommended_age_months' => 'required|integer',
            'dose_number'            => 'required|integer',
        ]);

        $vaccine = Vaccine::create($validated);

        return response()->json($vaccine, 201);
    }

    // UPDATE VACCINE
    public function update(Request $request, string $id)
    {
        $vaccine = Vaccine::findOrFail($id);

        $validated = $request->validate([
            'name'                   => 'sometimes|string',
            'description'            => 'nullable|string',
            'recommended_age_months' => 'sometimes|integer',
            'dose_number'            => 'sometimes|integer',
        ]);

        $vaccine->update($validated);

        return response()->json($vaccine);
    }

    // DELETE VACCINE
    public function destroy(string $id)
    {
        Vaccine::destroy($id);

        return response()->json(['message' => 'Deleted Successfully']);
    }

    // GET VACCINES BY CHILD
    public function getChildVaccines($childId)
    {
        $records = ChildVaccine::with('vaccine')
            ->where('child_id', $childId)
            ->get();

        return response()->json($records);
    }

    // RECORD VACCINE FOR CHILD
    public function recordChildVaccine(Request $request)
    {
        $validated = $request->validate([
            'child_id'      => 'required|exists:children,id',
            'vaccine_id'    => 'required|exists:vaccines,id',
            'given_date'    => 'nullable|date',
            'next_due_date' => 'nullable|date',
            'status'        => 'required|in:pending,given,missed',
            'notes'         => 'nullable|string',
        ]);

        $record = ChildVaccine::create($validated);

        return response()->json($record->load('vaccine'), 201);
    }

    // UPDATE CHILD VACCINE STATUS
    public function updateChildVaccine(Request $request, $id)
    {
        $record = ChildVaccine::findOrFail($id);

        $validated = $request->validate([
            'given_date'    => 'nullable|date',
            'next_due_date' => 'nullable|date',
            'status'        => 'sometimes|in:pending,given,missed',
            'notes'         => 'nullable|string',
        ]);

        $record->update($validated);

        return response()->json($record->load('vaccine'));
    }

    // GET PENDING VACCINES (แจ้งเตือน)
    public function getPendingVaccines()
    {
        $pending = ChildVaccine::with(['child', 'vaccine'])
            ->where('status', 'pending')
            ->whereNotNull('next_due_date')
            ->orderBy('next_due_date')
            ->get();

        return response()->json($pending);
    }
}