<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Analytics;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnalyticsTrackController extends Controller
{
    public function track(Request $request): JsonResponse
    {
        $data = [
            'url' => $request->input('url', '/'),
            'page_title' => $request->input('title', ''),
            'referrer' => $request->input('referrer', $request->header('Referer')),
            'country' => $this->getCountry($request),
            'device' => $this->getDevice($request->header('User-Agent')),
            'browser' => $this->getBrowser($request->header('User-Agent')),
            'ip_hash' => $request->ip() ? substr(md5($request->ip()), 0, 12) : null,
        ];

        Analytics::create($data);

        return response()->json(['message' => 'OK']);
    }

    private function getCountry(Request $request): ?string
    {
        $lang = $request->header('Accept-Language', '');
        if (preg_match('/\b(mn|MN)\b/', $lang)) return 'Монгол';
        if (preg_match('/\b(ru|RU)\b/', $lang)) return 'Орос';
        if (preg_match('/\b(ja|JP)\b/', $lang)) return 'Япон';
        if (preg_match('/\b(ko|KR)\b/', $lang)) return 'Солонгос';
        if (preg_match('/\b(zh|CN|TW)\b/', $lang)) return 'Хятад';
        if (preg_match('/\b(en)\b/', $lang)) return 'АНУ/UK';
        return 'Бусад';
    }

    private function getDevice(?string $ua): string
    {
        if (!$ua) return 'unknown';
        if (str_contains($ua, 'Mobile') || str_contains($ua, 'Android')) return 'mobile';
        if (str_contains($ua, 'iPad') || str_contains($ua, 'Tablet')) return 'tablet';
        return 'desktop';
    }

    private function getBrowser(?string $ua): string
    {
        if (!$ua) return 'unknown';
        if (str_contains($ua, 'Chrome') && !str_contains($ua, 'Edg')) return 'Chrome';
        if (str_contains($ua, 'Firefox')) return 'Firefox';
        if (str_contains($ua, 'Safari') && !str_contains($ua, 'Chrome')) return 'Safari';
        if (str_contains($ua, 'Edg')) return 'Edge';
        return 'Other';
    }
}
