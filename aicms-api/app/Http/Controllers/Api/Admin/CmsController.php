<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Blog;
use App\Models\Menu;
use App\Models\SiteSetting;
use App\Models\Slider;
use App\Services\AuditService;
use App\Services\BlogService;
use App\Services\ImageService;
use App\Services\MenuService;
use App\Services\SettingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CmsController extends Controller
{
    public function __construct(
        private MenuService $menuService,
        private BlogService $blogService,
        private SettingService $settingService,
        private ImageService $imageService,
        private AuditService $auditService,
    ) {}

    public function index(): JsonResponse
    {
        return response()->json([
            'sliders' => Slider::orderBy('sort_order')->get(),
            'banners' => Banner::latest()->get(),
            'menus' => Menu::orderBy('sort_order')->get(),
            'settings' => SiteSetting::all(),
        ]);
    }

    // Sliders
    public function storeSlider(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image_url' => 'required|string|max:2048',
            'button_text' => 'nullable|string|max:100',
            'button_link' => 'nullable|string|max:2048',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);
        $slider = Slider::create($validated);
        $this->auditService->log($request->user(), 'slider.create', $slider);
        return response()->json($slider, 201);
    }

    public function updateSlider(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image_url' => 'nullable|string|max:2048',
            'button_text' => 'nullable|string|max:100',
            'button_link' => 'nullable|string|max:2048',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);
        Slider::findOrFail($id)->update($validated);
        return response()->json(['message' => 'Updated']);
    }

    public function destroySlider(int $id): JsonResponse
    {
        Slider::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // Banners
    public function storeBanner(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image_url' => 'required|string|max:2048',
            'link' => 'nullable|string|max:2048',
            'position' => 'nullable|string|max:100',
            'is_active' => 'nullable|boolean',
        ]);
        $banner = Banner::create($validated);
        $this->auditService->log($request->user(), 'banner.create', $banner);
        return response()->json($banner, 201);
    }

    public function updateBanner(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image_url' => 'nullable|string|max:2048',
            'link' => 'nullable|string|max:2048',
            'position' => 'nullable|string|max:100',
            'is_active' => 'nullable|boolean',
        ]);
        Banner::findOrFail($id)->update($validated);
        return response()->json(['message' => 'Updated']);
    }

    public function destroyBanner(int $id): JsonResponse
    {
        Banner::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // Menus
    public function storeMenu(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'label' => 'required|string|max:255',
            'url' => 'nullable|string|max:2048',
            'parent_id' => 'nullable|integer|exists:menus,id',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);
        $menu = Menu::create($validated);
        $this->auditService->log($request->user(), 'menu.create', $menu);
        return response()->json($menu, 201);
    }

    public function updateMenu(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'label' => 'nullable|string|max:255',
            'url' => 'nullable|string|max:2048',
            'parent_id' => 'nullable|integer|exists:menus,id',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);
        Menu::findOrFail($id)->update($validated);
        return response()->json(['message' => 'Updated']);
    }

    public function destroyMenu(int $id): JsonResponse
    {
        Menu::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function reorderMenus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|integer|exists:menus,id',
            'items.*.parent_id' => 'nullable|integer|exists:menus,id',
            'items.*.sort_order' => 'nullable|integer|min:0',
        ]);
        $this->menuService->reorder($validated['items']);
        return response()->json(['message' => 'Reordered']);
    }

    // Settings
    public function updateSettings(Request $request): JsonResponse
    {
        $knownKeys = $this->settingService->getKnownKeys();

        $rules = [];
        foreach ($knownKeys as $key) {
            $rules[$key] = 'nullable|string|max:65000';
        }
        $rules['contact_email'] = 'nullable|email|max:255';
        $rules['site_name'] = 'nullable|string|max:255';

        $validated = $request->validate($rules);
        $this->settingService->update($validated);

        return response()->json(['message' => 'Settings updated']);
    }

    // Blog management
    public function blogs(Request $request): JsonResponse
    {
        $blogs = $this->blogService->getAllPaginated($request);
        return response()->json([
            'data' => $blogs->items(),
            'meta' => [
                'current_page' => $blogs->currentPage(),
                'last_page' => $blogs->lastPage(),
                'total' => $blogs->total(),
            ],
        ]);
    }

    public function storeBlog(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:500',
            'content' => 'nullable|string',
            'thumbnail' => 'nullable|string|max:2048',
            'excerpt' => 'nullable|string|max:500',
            'category' => 'nullable|string|max:100',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'is_published' => 'nullable|boolean',
            'published_at' => 'nullable|date',
            'slug' => 'nullable|string|unique:blogs,slug|max:500',
        ]);
        $blog = $this->blogService->store($validated, $request->user()->id);
        $this->auditService->log($request->user(), 'blog.create', $blog);
        return response()->json($blog, 201);
    }

    public function updateBlog(Request $request, int $id): JsonResponse
    {
        $blog = Blog::findOrFail($id);
        $validated = $request->validate([
            'title' => 'nullable|string|max:500',
            'content' => 'nullable|string',
            'thumbnail' => 'nullable|string|max:2048',
            'excerpt' => 'nullable|string|max:500',
            'category' => 'nullable|string|max:100',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'is_published' => 'nullable|boolean',
            'published_at' => 'nullable|date',
            'slug' => 'nullable|string|unique:blogs,slug,' . $id . '|max:500',
        ]);
        $blog = $this->blogService->update($blog, $validated);
        return response()->json($blog);
    }

    public function destroyBlog(int $id): JsonResponse
    {
        Blog::findOrFail($id)->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate(['image' => 'required|image|mimes:jpeg,png,gif,webp,svg|max:5120']);

        $path = $this->imageService->upload($request->file('image'));
        $url = $this->imageService->url($path);

        return response()->json(['url' => $url]);
    }
}
