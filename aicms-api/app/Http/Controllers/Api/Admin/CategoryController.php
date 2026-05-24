<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::with('children')->whereNull('parent_id')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => $categories]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'icon' => 'nullable|string|max:50',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $category = Category::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'icon' => $validated['icon'] ?? '📁',
            'parent_id' => $validated['parent_id'] ?? null,
        ]);

        return response()->json(['data' => $category], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'icon' => 'nullable|string|max:50',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $data = $validated;
        if (!empty($validated['name'])) {
            $data['slug'] = Str::slug($validated['name']);
        }

        $category->update($data);

        return response()->json(['data' => $category]);
    }

    public function destroy(int $id): JsonResponse
    {
        $category = Category::withCount('courses')->findOrFail($id);

        if ($category->courses_count > 0) {
            return response()->json([
                'message' => 'Энэ категорид ' . $category->courses_count . ' сургалт байна. Эхлээд сургалтуудыг шилжүүлнэ үү.',
            ], 400);
        }

        $category->children()->update(['parent_id' => null]);
        $category->delete();

        return response()->json(['message' => 'Устгагдлаа']);
    }

    public function all(): JsonResponse
    {
        return response()->json(['data' => Category::orderBy('name')->get()]);
    }
}
