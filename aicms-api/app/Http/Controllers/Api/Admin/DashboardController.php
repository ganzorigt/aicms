<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Blog;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalUsers = User::count();
        $totalBlogs = Blog::count();
        $unreadMessages = ContactMessage::where('is_read', false)->count();

        return response()->json([
            'data' => [
                'total_users' => $totalUsers,
                'total_blogs' => $totalBlogs,
                'unread_messages' => $unreadMessages,
            ],
        ]);
    }
}
