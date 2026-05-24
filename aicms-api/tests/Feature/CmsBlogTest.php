<?php

namespace Tests\Feature;

use App\Models\Blog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CmsBlogTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create([
            'role' => 'admin',
            'admin_level' => 5,
            'is_active' => true,
        ]);
    }

    public function test_admin_can_list_blogs(): void
    {
        Blog::factory()->count(5)->create(['user_id' => $this->admin->id]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/blogs');

        $response->assertOk()
            ->assertJsonStructure(['data', 'meta']);
    }

    public function test_admin_can_create_blog(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/blogs', [
                'title' => 'Test Blog Post',
                'content' => '<p>Hello world</p>',
                'category' => 'tech',
                'is_published' => true,
            ]);

        $response->assertCreated()
            ->assertJsonPath('title', 'Test Blog Post')
            ->assertJsonPath('slug', 'test-blog-post');

        $this->assertDatabaseHas('blogs', ['title' => 'Test Blog Post']);
    }

    public function test_admin_can_update_blog(): void
    {
        $blog = Blog::factory()->create(['user_id' => $this->admin->id]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/admin/blogs/{$blog->id}", [
                'title' => 'Updated Title',
                'is_published' => false,
            ]);

        $response->assertOk()
            ->assertJsonPath('title', 'Updated Title');

        $this->assertDatabaseHas('blogs', ['id' => $blog->id, 'title' => 'Updated Title', 'is_published' => false]);
    }

    public function test_admin_can_delete_blog(): void
    {
        $blog = Blog::factory()->create(['user_id' => $this->admin->id]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/admin/blogs/{$blog->id}");

        $response->assertOk();
        $this->assertDatabaseMissing('blogs', ['id' => $blog->id]);
    }

    public function test_blog_creation_requires_title(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/blogs', [
                'content' => 'no title here',
            ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);
    }

    public function test_blog_slug_is_auto_generated(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/blogs', [
                'title' => 'Монгол хэл дээрх гарчиг',
                'content' => '<p>Тест</p>',
            ]);

        $response->assertCreated();
        $this->assertNotEmpty($response->json('slug'));
    }

    public function test_blog_with_meta_tags(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/admin/blogs', [
                'title' => 'SEO Optimized Post',
                'content' => '<p>Content</p>',
                'meta_title' => 'Custom Meta Title',
                'meta_description' => 'Custom meta description for SEO',
            ]);

        $response->assertCreated()
            ->assertJsonPath('meta_title', 'Custom Meta Title')
            ->assertJsonPath('meta_description', 'Custom meta description for SEO');
    }

    public function test_unauthenticated_user_cannot_access_admin_blogs(): void
    {
        $response = $this->getJson('/api/admin/blogs');
        $response->assertUnauthorized();
    }
}
