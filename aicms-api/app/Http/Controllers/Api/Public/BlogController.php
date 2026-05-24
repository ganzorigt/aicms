<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Blog::where('is_published', true)
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->latest();

        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }

        $blogs = $query->get();

        return response()->json([
            'data' => $blogs->map(fn($b) => [
                'id' => $b->id,
                'title' => $b->title,
                'slug' => $b->slug,
                'category' => $b->category,
                'thumbnail' => $b->thumbnail,
                'excerpt' => $b->excerpt,
                'content' => $b->content,
                'created_at' => $b->published_at?->format('Y-m-d') ?? $b->created_at?->format('Y-m-d'),
            ]),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $blog = Blog::where('slug', $slug)
            ->where('is_published', true)
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->first();

        if (!$blog) {
            return response()->json(['message' => 'Blog not found'], 404);
        }

        return response()->json([
            'data' => [
                'id' => $blog->id,
                'title' => $blog->title,
                'slug' => $blog->slug,
                'category' => $blog->category,
                'thumbnail' => $blog->thumbnail,
                'excerpt' => $blog->excerpt,
                'content' => $blog->content,
                'created_at' => $blog->published_at?->format('Y-m-d') ?? $blog->created_at?->format('Y-m-d'),
            ],
        ]);
    }
}
