<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Child;

class ChildController extends Controller
{
    // GET ALL
    public function index()
    {
        $children = Child::with('parent')->get();

        return response()->json($children->map(function ($child) {
            return $this->formatChildData($child);
        }));
    }

    // CREATE
    public function store(Request $request)
    {
        $child = Child::create([
            'parent_id' => $request->parent_id,
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'birth_date' => $request->birth_date,
            'gender' => $request->gender,
            'weight' => $request->weight,
            'height' => $request->height,
            'address' => $request->address,
            'latitude' => $request->latitude,   // ← เพิ่ม
            'longitude' => $request->longitude,  // ← เพิ่ม
        ]);

        // โหลด relation parent แล้วค่อยส่งกลับ
        return response()->json([
            'message' => 'Child created successfully',
            'data' => $this->formatChildData($child->load('parent'))
        ]);
    }

    // GET BY ID
    public function show($id)
    {
        $child = Child::with('parent')->find($id);

        if (!$child) {
            return response()->json([
                'message' => 'Child not found'
            ], 404);
        }

        return response()->json($this->formatChildData($child));
    }

    // UPDATE
    public function update(Request $request, $id)
    {
        $child = Child::find($id);

        if (!$child) {
            return response()->json([
                'message' => 'Child not found'
            ], 404);
        }

        $child->update([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'weight' => $request->weight,
            'height' => $request->height,
            'address' => $request->address,
            'latitude' => $request->latitude,   // ← เพิ่ม
            'longitude' => $request->longitude,  // ← เพิ่ม
        ]);

        return response()->json([
            'message' => 'Updated successfully',
            'data' => $this->formatChildData($child->load('parent'))
        ]);
    }

    // DELETE
    public function destroy($id)
    {
        $child = Child::find($id);

        if (!$child) {
            return response()->json([
                'message' => 'Child not found'
            ], 404);
        }

        $child->delete();

        return response()->json([
            'message' => 'Deleted successfully'
        ]);
    }

    // ─── ฟังก์ชันช่วยสำหรับจัดรูปแบบข้อมูลให้สวยงาม ───
    private function formatChildData($child)
    {
        return [
            'id' => $child->id,
            'parent_id' => $child->parent_id,
            'first_name' => $child->first_name,
            'last_name' => $child->last_name,
            'gender' => $child->gender,
            'birth_date' => $child->birth_date,
            'weight' => $child->weight,
            'height' => $child->height,
            'address' => $child->address,
            'latitude' => $child->latitude,
            'longitude' => $child->longitude,
            'parent_name' => $child->parent ? "{$child->parent->first_name} {$child->parent->last_name}" : null,
            'parent_phone' => $child->parent ? $child->parent->phone : null,
        ];
    }
}