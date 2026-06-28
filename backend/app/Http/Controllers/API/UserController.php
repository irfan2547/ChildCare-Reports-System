<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return User::select('id', 'name', 'email', 'role', 'created_at')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string',
            'email'    => 'required|email|unique:users',
            'password' => 'required|min:6',
            'role'     => 'required|in:admin,staff,viewer',
        ]);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role'     => $validated['role'],
        ]);

        return response()->json(
            $user->only('id', 'name', 'email', 'role'),
            201
        );
    }

    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name'  => 'sometimes|string',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'role'  => 'sometimes|in:admin,staff,viewer',
        ]);

        $user->update($validated);

        return response()->json($user->only('id', 'name', 'email', 'role'));
    }

    public function destroy(string $id)
    {
        User::destroy($id);
        return response()->json(['message' => 'Deleted Successfully']);
    }

    public function show(string $id)
    {
        return User::select('id', 'name', 'email', 'role')
            ->findOrFail($id);
    }
}