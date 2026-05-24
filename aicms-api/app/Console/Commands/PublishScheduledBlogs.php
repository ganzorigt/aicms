<?php

namespace App\Console\Commands;

use App\Models\Blog;
use Illuminate\Console\Command;

class PublishScheduledBlogs extends Command
{
    protected $signature = 'blogs:publish-scheduled';
    protected $description = 'Publish blog posts that have reached their scheduled publish time';

    public function handle(): int
    {
        $count = Blog::where('is_published', false)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->update(['is_published' => true]);

        $this->info("Published {$count} scheduled blog post(s).");

        return Command::SUCCESS;
    }
}
