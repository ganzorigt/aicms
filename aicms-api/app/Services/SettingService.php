<?php

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;

class SettingService
{
    private const CACHE_KEY = 'site_settings';
    private const CACHE_TTL = 3600;

    private array $knownKeys = [
        'site_name', 'site_description', 'site_logo', 'favicon',
        'contact_email', 'contact_phone', 'contact_address',
        'footer_description', 'footer_copyright',
        'social_facebook', 'social_twitter', 'social_instagram', 'social_linkedin', 'social_youtube',
        'privacy_policy', 'terms_of_service',
        'cert_title', 'cert_subtitle', 'cert_body_prefix', 'cert_body_suffix',
        'cert_course_text', 'cert_teacher_label', 'cert_signature_label', 'cert_footer_text',
    ];

    private array $keyMeta = [
        'privacy_policy' => ['type' => 'html', 'group' => 'legal'],
        'terms_of_service' => ['type' => 'html', 'group' => 'legal'],
        'cert_title' => ['type' => 'text', 'group' => 'certificate'],
        'cert_subtitle' => ['type' => 'text', 'group' => 'certificate'],
        'cert_body_prefix' => ['type' => 'text', 'group' => 'certificate'],
        'cert_body_suffix' => ['type' => 'text', 'group' => 'certificate'],
        'cert_course_text' => ['type' => 'text', 'group' => 'certificate'],
        'cert_teacher_label' => ['type' => 'text', 'group' => 'certificate'],
        'cert_signature_label' => ['type' => 'text', 'group' => 'certificate'],
        'cert_footer_text' => ['type' => 'text', 'group' => 'certificate'],
    ];

    public function all(): array
    {
        return Cache::remember(self::CACHE_KEY, self::CACHE_TTL, function () {
            return SiteSetting::all()->pluck('value', 'key')->toArray();
        });
    }

    public function get(string $key, $default = null): ?string
    {
        $all = $this->all();
        return $all[$key] ?? $default;
    }

    public function update(array $values): void
    {
        foreach ($values as $key => $value) {
            if (!in_array($key, $this->knownKeys)) continue;
            SiteSetting::updateOrCreate(['key' => $key], [
                'value' => $value,
                'type' => $this->keyMeta[$key]['type'] ?? 'text',
                'group' => $this->keyMeta[$key]['group'] ?? 'general',
            ]);
        }
        Cache::forget(self::CACHE_KEY);
    }

    public function getKnownKeys(): array
    {
        return $this->knownKeys;
    }

    public function getKeyMeta(): array
    {
        return $this->keyMeta;
    }

    public function flushCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
