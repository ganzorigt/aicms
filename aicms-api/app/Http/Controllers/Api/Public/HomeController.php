<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Slider;
use App\Services\BlogService;
use App\Services\MenuService;
use App\Services\SettingService;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function __construct(
        private MenuService $menuService,
        private BlogService $blogService,
        private SettingService $settingService,
    ) {}

    public function index(): JsonResponse
    {
        $sliders = Slider::where('is_active', true)->orderBy('sort_order')->get()->map(fn($s) => [
            'id' => $s->id,
            'title' => $s->title,
            'subtitle' => $s->subtitle,
            'image_url' => $s->image_url,
            'button_text' => $s->button_text,
            'button_link' => $s->button_link,
        ]);

        $latestBlogs = $this->blogService->getPublished([], 5);

        $banner = Banner::where('is_active', true)
            ->where('position', 'home')
            ->latest()
            ->first();

        $bannerData = null;
        if ($banner) {
            $bannerData = [
                'title' => $banner->title,
                'subtitle' => $banner->subtitle,
                'image_url' => $banner->image_url,
                'link' => $banner->link,
            ];
        }

        $menu = $this->menuService->buildTree();

        $settings = $this->settingService->all();

        return response()->json([
            'data' => [
                'sliders' => $sliders,
                'blogs' => $latestBlogs,
                'banner' => $bannerData,
                'menu' => $menu,
                'settings' => $settings,
            ],
        ]);
    }

    public function setting(string $key): JsonResponse
    {
        $value = $this->settingService->get($key);
        return response()->json(['key' => $key, 'value' => $value]);
    }
}
