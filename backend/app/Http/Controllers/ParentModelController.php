<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ParentModel;

class ParentModelController extends Controller
{
    public function index()
    {
        return ParentModel::with('children')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'first_name' => 'required|string',
            'last_name'  => 'required|string',
            'phone'      => 'nullable|string',
            'email'      => 'nullable|email',
            'address'    => 'nullable|string',
        ]);

        $parent = ParentModel::create($validated);

        return response()->json($parent, 201);
    }

    public function show(string $id)
    {
        return ParentModel::with('children')->findOrFail($id);
    }

    public function update(Request $request, string $id)
    {
        $parent = ParentModel::findOrFail($id);

        $validated = $request->validate([
            'first_name' => 'sometimes|string',
            'last_name'  => 'sometimes|string',
            'phone'      => 'nullable|string',
            'email'      => 'nullable|email',
            'address'    => 'nullable|string',
        ]);

        $parent->update($validated);

        return response()->json($parent);
    }

    public function destroy(string $id)
    {
        ParentModel::destroy($id);

        return response()->json(['message' => 'Deleted Successfully']);
    }
}