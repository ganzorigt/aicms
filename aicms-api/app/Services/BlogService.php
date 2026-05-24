<?php

namespace App\Services;

use App\Models\Blog;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BlogService
{
    public function generateSlug(string $title, ?int $excludeId = null): string
    {
        $slug = Str::slug($title);
        $originalSlug = $slug;
        $counter = 1;

        $query = Blog::where('slug', $slug);
        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        while ($query->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $counter++;
            $query = Blog::where('slug', $slug);
            if ($excludeId) {
                $query->where('id', '!=', $excludeId);
            }
        }

        return $slug;
    }

    public function store(array $data, int $userId): Blog
    {
        $data['slug'] = $data['slug'] ?? $this->generateSlug($data['title']);
        $data['user_id'] = $userId;
        if (empty($data['published_at'])) {
            $data['published_at'] = now();
        }
        return Blog::create($data);
    }

    public function update(Blog $blog, array $data): Blog
    {
        if (!empty($data['slug'])) {
            // Use provided slug (validation already ensures uniqueness)
        } elseif (!empty($data['title'])) {
            $data['slug'] = $this->generateSlug($data['title'], $blog->id);
        }
        $blog->update($data);
        return $blog;
    }

    public function getPublished(array $filters = [], int $limit = 5)
    {
        $query = Blog::where('is_published', true)
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->latest();

        if (!empty($filters['category'])) {
            $query->where('category', $filters['category']);
        }

        return $query->limit($limit)->get()->map(fn($b) => [
            'id' => $b->id,
            'title' => $b->title,
            'slug' => $b->slug,
            'category' => $b->category,
            'thumbnail' => $b->thumbnail,
            'excerpt' => $b->excerpt ?: mb_substr(strip_tags($b->content ?? ''), 0, 120),
            'content' => $b->content,
            'created_at' => $b->published_at?->format('Y-m-d') ?? $b->created_at?->format('Y-m-d'),
        ]);
    }

    public function getAllPaginated(Request $request)
    {
        $query = Blog::latest();
        if ($request->has('category') && $request->category) {
            $query->where('category', $request->category);
        }
        return $query->paginate(20);
    }
}
