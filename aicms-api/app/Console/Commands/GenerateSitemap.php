<?php

namespace App\Console\Commands;

use App\Models\Blog;
use Illuminate\Console\Command;

class GenerateSitemap extends Command
{
    protected $signature = 'sitemap:generate';
    protected $description = 'Generate an XML sitemap for the site';

    public function handle(): int
    {
        $baseUrl = config('app.frontend_url', config('app.url'));

        $pages = Blog::where('is_published', true)
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->get();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . PHP_EOL;
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . PHP_EOL;

        $xml .= $this->url($baseUrl . '/', '1.0', 'daily');
        $xml .= $this->url($baseUrl . '/blogs', '0.8', 'daily');
        $xml .= $this->url($baseUrl . '/contact', '0.5', 'monthly');
        $xml .= $this->url($baseUrl . '/privacy', '0.3', 'monthly');
        $xml .= $this->url($baseUrl . '/terms', '0.3', 'monthly');

        foreach ($pages as $page) {
            $priority = $page->category ? '0.7' : '0.6';
            $url = $baseUrl . '/blogs/' . $page->slug;
            $lastmod = ($page->published_at ?? $page->updated_at)?->toIso8601String();
            $xml .= $this->url($url, $priority, 'weekly', $lastmod);
        }

        $xml .= '</urlset>' . PHP_EOL;

        file_put_contents(public_path('sitemap.xml'), $xml);

        $this->info('Sitemap generated: ' . public_path('sitemap.xml'));
        $this->info('Total URLs: ' . (5 + $pages->count()));

        return Command::SUCCESS;
    }

    private function url(string $loc, string $priority, string $changefreq, ?string $lastmod = null): string
    {
        $xml = '  <url>' . PHP_EOL;
        $xml .= '    <loc>' . htmlspecialchars($loc) . '</loc>' . PHP_EOL;
        if ($lastmod) {
            $xml .= '    <lastmod>' . $lastmod . '</lastmod>' . PHP_EOL;
        }
        $xml .= '    <changefreq>' . $changefreq . '</changefreq>' . PHP_EOL;
        $xml .= '    <priority>' . $priority . '</priority>' . PHP_EOL;
        $xml .= '  </url>' . PHP_EOL;
        return $xml;
    }
}
