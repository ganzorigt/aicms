<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Analytics;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function summary(): JsonResponse
    {
        $today = now()->toDateString();
        $weekAgo = now()->subDays(7)->toDateString();
        $monthAgo = now()->subDays(30)->toDateString();

        $totalViews = Analytics::count();
        $todayViews = Analytics::whereDate('created_at', $today)->count();
        $weekViews = Analytics::whereDate('created_at', '>=', $weekAgo)->count();
        $monthViews = Analytics::whereDate('created_at', '>=', $monthAgo)->count();

        $uniquePages = Analytics::distinct('url')->count('url');
        $uniqueCountries = Analytics::whereNotNull('country')->distinct('country')->count('country');

        return response()->json(['data' => [
            'total_views' => $totalViews,
            'today_views' => $todayViews,
            'week_views' => $weekViews,
            'month_views' => $monthViews,
            'unique_pages' => $uniquePages,
            'unique_countries' => $uniqueCountries,
        ]]);
    }

    public function chart(Request $request): JsonResponse
    {
        $days = (int) ($request->get('days', 7));
        $data = Analytics::whereDate('created_at', '>=', now()->subDays($days))
            ->selectRaw("DATE(created_at) as date, COUNT(*) as views")
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json(['data' => $data]);
    }

    public function topPages(Request $request): JsonResponse
    {
        $days = (int) ($request->get('days', 30));
        $data = Analytics::whereDate('created_at', '>=', now()->subDays($days))
            ->selectRaw('url, page_title, COUNT(*) as views')
            ->groupBy('url', 'page_title')
            ->orderByDesc('views')
            ->limit(10)
            ->get();

        return response()->json(['data' => $data]);
    }

    public function countries(Request $request): JsonResponse
    {
        $days = (int) ($request->get('days', 30));
        $data = Analytics::whereDate('created_at', '>=', now()->subDays($days))
            ->whereNotNull('country')
            ->selectRaw('country, COUNT(*) as views')
            ->groupBy('country')
            ->orderByDesc('views')
            ->limit(10)
            ->get();

        return response()->json(['data' => $data]);
    }

    public function devices(): JsonResponse
    {
        $data = Analytics::selectRaw('device, COUNT(*) as views')
            ->groupBy('device')
            ->orderByDesc('views')
            ->get();

        return response()->json(['data' => $data]);
    }

    public function recent(): JsonResponse
    {
        $data = Analytics::latest()->limit(20)->get();
        return response()->json(['data' => $data]);
    }
}
