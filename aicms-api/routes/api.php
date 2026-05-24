<?php

use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\SocialAuthController;
use App\Http\Controllers\Api\Public\HomeController;
use App\Http\Controllers\Api\Public\CategoryController;
use App\Http\Controllers\Api\Public\BlogController;
use App\Http\Controllers\Api\Public\ContactController;
use App\Http\Controllers\Api\Admin\CmsController;
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\ContactController as AdminContactController;
use App\Http\Controllers\Api\Admin\AnalyticsController;
use App\Http\Controllers\Api\AnalyticsTrackController;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);
    Route::get('{provider}/redirect', [SocialAuthController::class, 'redirect'])->where('provider', 'google|facebook|apple|x');
    Route::get('{provider}/callback', [SocialAuthController::class, 'callback'])->where('provider', 'google|facebook|apple|x');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::get('email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail'])->name('verification.verify');

// Public
Route::post('track', [AnalyticsTrackController::class, 'track'])->middleware('throttle:60,1');
Route::get('home', [HomeController::class, 'index']);
Route::get('categories', [CategoryController::class, 'index']);
Route::get('blogs', [BlogController::class, 'index']);
Route::get('blogs/{slug}', [BlogController::class, 'show']);
Route::get('settings/{key}', [HomeController::class, 'setting']);
Route::post('contact', [ContactController::class, 'send'])->middleware('throttle:5,1');

// Authenticated
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('dashboard', [AdminDashboardController::class, 'index']);
        Route::get('users', [UserController::class, 'index']);
        Route::post('users', [UserController::class, 'store'])->middleware('admin_level:5');
        Route::put('users/{id}', [UserController::class, 'update'])->middleware('admin_level:5');
        Route::put('users/{id}/toggle', [UserController::class, 'toggleActive'])->middleware('admin_level:3');
        Route::put('users/{id}/reset-password', [UserController::class, 'resetPassword'])->middleware('admin_level:5');
        Route::put('users/{id}/verify-email', [UserController::class, 'verifyEmail'])->middleware('admin_level:3');
        Route::get('cms', [CmsController::class, 'index']);
        Route::post('cms/sliders', [CmsController::class, 'storeSlider']);
        Route::put('cms/sliders/{id}', [CmsController::class, 'updateSlider']);
        Route::delete('cms/sliders/{id}', [CmsController::class, 'destroySlider']);
        Route::post('cms/banners', [CmsController::class, 'storeBanner']);
        Route::put('cms/banners/{id}', [CmsController::class, 'updateBanner']);
        Route::delete('cms/banners/{id}', [CmsController::class, 'destroyBanner']);
        Route::post('cms/menus', [CmsController::class, 'storeMenu']);
        Route::put('cms/menus/reorder', [CmsController::class, 'reorderMenus']);
        Route::put('cms/menus/{id}', [CmsController::class, 'updateMenu']);
        Route::delete('cms/menus/{id}', [CmsController::class, 'destroyMenu']);
        Route::put('cms/settings', [CmsController::class, 'updateSettings']);
        Route::get('blogs', [CmsController::class, 'blogs']);
        Route::post('blogs', [CmsController::class, 'storeBlog']);
        Route::put('blogs/{id}', [CmsController::class, 'updateBlog']);
        Route::delete('blogs/{id}', [CmsController::class, 'destroyBlog']);
        Route::post('upload', [CmsController::class, 'uploadImage']);
        Route::get('categories', [AdminCategoryController::class, 'index']);
        Route::post('categories', [AdminCategoryController::class, 'store']);
        Route::put('categories/{id}', [AdminCategoryController::class, 'update']);
        Route::delete('categories/{id}', [AdminCategoryController::class, 'destroy']);
        Route::get('categories-all', [AdminCategoryController::class, 'all']);
        Route::get('contacts', [AdminContactController::class, 'index']);
        Route::put('contacts/{id}/read', [AdminContactController::class, 'markRead']);
        Route::delete('contacts/{id}', [AdminContactController::class, 'destroy']);
        Route::get('analytics/summary', [AnalyticsController::class, 'summary']);
        Route::get('analytics/chart', [AnalyticsController::class, 'chart']);
        Route::get('analytics/top-pages', [AnalyticsController::class, 'topPages']);
        Route::get('analytics/countries', [AnalyticsController::class, 'countries']);
        Route::get('analytics/devices', [AnalyticsController::class, 'devices']);
        Route::get('analytics/recent', [AnalyticsController::class, 'recent']);
    });
});
