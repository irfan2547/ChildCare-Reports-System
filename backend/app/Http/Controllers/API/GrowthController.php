<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\GrowthRecord;
use App\Models\Child;

class GrowthController extends Controller
{
    // GET ALL RECORDS BY CHILD
    public function getByChild($childId)
    {
        $records = GrowthRecord::where('child_id', $childId)
            ->orderBy('recorded_date')
            ->get();

        return response()->json($records);
    }

    // STORE
    public function store(Request $request)
    {
        $validated = $request->validate([
            'child_id'          => 'required|exists:children,id',
            'recorded_date'     => 'required|date',
            'weight'            => 'nullable|numeric|min:0',
            'height'            => 'nullable|numeric|min:0',
            'head_circumference'=> 'nullable|numeric|min:0',
            'notes'             => 'nullable|string',
        ]);

        $record = GrowthRecord::create($validated);

        return response()->json($record, 201);
    }

    // UPDATE
    public function update(Request $request, string $id)
    {
        $record = GrowthRecord::findOrFail($id);

        $validated = $request->validate([
            'recorded_date'     => 'sometimes|date',
            'weight'            => 'nullable|numeric|min:0',
            'height'            => 'nullable|numeric|min:0',
            'head_circumference'=> 'nullable|numeric|min:0',
            'notes'             => 'nullable|string',
        ]);

        $record->update($validated);

        return response()->json($record);
    }

    // DELETE
    public function destroy(string $id)
    {
        GrowthRecord::destroy($id);

        return response()->json(['message' => 'Deleted Successfully']);
    }

    // GET ALL WITH CHILD INFO
    public function index()
    {
        $records = GrowthRecord::with('child')
            ->orderBy('recorded_date', 'desc')
            ->get();

        return response()->json($records);
    }
}