<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if ($request->has('role')) {
            $query->where('role', $request->role);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->latest()->paginate(20);

        return response()->json([
            'data' => UserResource::collection($users),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'total' => $users->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:6',
            'role' => 'required|in:admin',
            'admin_level' => 'nullable|integer|min:1|max:5',
            'phone' => 'nullable|string|max:20',
            'bio' => 'nullable|string|max:1000',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => 'admin',
            'admin_level' => $validated['admin_level'] ?? 1,
            'phone' => $validated['phone'] ?? null,
            'bio' => $validated['bio'] ?? null,
            'is_active' => true,
        ]);

        return response()->json([
            'data' => new UserResource($user),
            'message' => 'Хэрэглэгч амжилттай үүслээ',
        ], 201);
    }

    public function toggleActive(int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        $currentAdmin = request()->user();

        if ($currentAdmin && $user->admin_level >= $currentAdmin->admin_level && $currentAdmin->id !== $user->id) {
            return response()->json(['message' => 'Cannot deactivate user with equal or higher admin level'], 403);
        }

        $user->update(['is_active' => !$user->is_active]);

        return response()->json([
            'data' => new UserResource($user),
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'email' => 'nullable|email|unique:users,email,' . $id,
            'admin_level' => 'nullable|integer|min:1|max:5',
            'phone' => 'nullable|string|max:20',
            'bio' => 'nullable|string|max:1000',
        ]);

        $user->update($validated);

        return response()->json([
            'data' => new UserResource($user),
            'message' => 'Хэрэглэгч шинэчлэгдлээ',
        ]);
    }

    public function resetPassword(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        $validated = $request->validate([
            'password' => 'required|min:6',
        ]);

        $user->update(['password' => $validated['password']]);

        return response()->json([
            'message' => 'Нууц үг амжилттай солигдлоо',
        ]);
    }

    public function verifyEmail(int $id): JsonResponse
    {
        $user = User::findOrFail($id);

        if ($user->hasVerifiedEmail()) {
            return response()->json(['message' => 'И-мэйл аль хэдийн баталгаажуулсан']);
        }

        $user->markEmailAsVerified();

        return response()->json([
            'message' => 'И-мэйл амжилттай баталгаажлаа',
        ]);
    }
}
