<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Blog;
use App\Models\Category;
use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@aicms.mn',
            'password' => 'password',
            'role' => 'admin',
            'admin_level' => 5,
            'is_active' => true,
        ]);

        // Default site settings
        $settings = [
            'site_name' => 'AiCMS',
            'contact_email' => 'info@aicms.mn',
            'contact_phone' => '+976 9900-0000',
            'contact_address' => 'Улаанбаатар, Монгол',
            'footer_description' => 'Дижитал шийдлийн түнш',
            'footer_copyright' => 'AiCMS. Бүх эрх хуулиар хамгаалагдсан.',
        ];
        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(['key' => $key], ['value' => $value, 'type' => 'text', 'group' => 'general']);
        }

        // Demo categories
        $cats = ['Технологи', 'Дизайн', 'Маркетинг', 'Бизнес', 'Хөгжүүлэлт'];
        foreach ($cats as $cat) {
            Category::create(['name' => $cat, 'slug' => \Illuminate\Support\Str::slug($cat), 'icon' => '📁']);
        }

        // Demo pages
        $pages = [
            [
                'title' => 'Бидний тухай',
                'slug' => 'about',
                'excerpt' => 'AiCMS нь Монголын дижитал салбарт үйл ажиллагаа явуулж буй мэдээллийн технологийн компани юм.',
                'content' => '<h2>Бидний тухай</h2><p>AiCMS нь 2020 оноос хойш Монголын дижитал салбарт үйл ажиллагаа явуулж буй мэдээллийн технологийн компани юм. Бид вэбсайт хөгжүүлэлт, мобайл аппликейшн, UI/UX дизайн, клауд инфраструктур, кибер аюулгүй байдлын чиглэлээр үйлчилгээ үзүүлдэг.</p><h3>Бидний баг</h3><p>20+ мэргэжилтэн, инженер, дизайнеруудаас бүрдсэн баг таны төслийг амжилттай хэрэгжүүлэхэд туслахад бэлэн.</p>',
            ],
            [
                'title' => 'Үйлчилгээ',
                'slug' => 'services',
                'excerpt' => 'Орчин үеийн технологийн шийдлүүд',
                'content' => '<h2>Үйлчилгээ</h2><ul><li><strong>Вэб хөгжүүлэлт</strong> — React, Laravel, Node.js ашиглан орчин үеийн вэбсайт, веб аппликейшн хөгжүүлнэ.</li><li><strong>Мобайл аппликейшн</strong> — iOS, Android платформд зориулсан мобайл апп хөгжүүлэлт.</li><li><strong>UI/UX Дизайн</strong> — Хэрэглэгчийн туршлагад төвлөрсөн, гоёмсог интерфейс дизайн.</li><li><strong>Клауд шийдэл</strong> — AWS, Google Cloud дээр найдвартай, өргөжих боломжтой систем.</li></ul>',
            ],
            [
                'title' => 'Холбоо барих',
                'slug' => 'contact-info',
                'is_published' => false,
                'excerpt' => 'Бидэнтэй холбогдох',
                'content' => '<p>Холбоо барих мэдээлэл</p>',
            ],
        ];

        foreach ($pages as $page) {
            Blog::create([
                'user_id' => 1,
                'title' => $page['title'],
                'slug' => $page['slug'],
                'excerpt' => $page['excerpt'] ?? null,
                'content' => $page['content'],
                'is_published' => $page['is_published'] ?? true,
                'published_at' => now(),
            ]);
        }

        // Demo blog posts
        $posts = [
            ['title' => '2026 оны веб технологийн тренд', 'slug' => 'web-trends-2026', 'excerpt' => 'Шинэ технологи, framework, хэрэгслүүд'],
            ['title' => 'AI Монголд — боломж ба сорилт', 'slug' => 'ai-mongolia', 'excerpt' => 'Хиймэл оюун ухааны хөгжил'],
            ['title' => 'Стартап компаниудад зориулсан IT зөвлөгөө', 'slug' => 'startup-it-tips', 'excerpt' => 'Эхлэгч бизнесүүдэд'],
        ];
        foreach ($posts as $post) {
            Blog::create([
                'user_id' => 1,
                'title' => $post['title'],
                'slug' => $post['slug'],
                'excerpt' => $post['excerpt'],
                'content' => '<p>' . $post['excerpt'] . ' тухай дэлгэрэнгүй мэдээлэл.</p>',
                'is_published' => true,
                'published_at' => now(),
            ]);
        }
    }
}
