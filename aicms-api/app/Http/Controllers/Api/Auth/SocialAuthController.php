<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class SocialAuthController extends Controller
{
    private function resolveProvider(string $provider): string
    {
        return match ($provider) {
            'x' => 'twitter',
            default => $provider,
        };
    }

    public function redirect(string $provider): RedirectResponse
    {
        $driver = Socialite::driver($this->resolveProvider($provider));

        if ($provider === 'apple') {
            $driver = $driver->scopes(['name', 'email']);
        }

        return $driver->redirect();
    }

    public function callback(string $provider): RedirectResponse
    {
        try {
            $socialUser = Socialite::driver($this->resolveProvider($provider))->user();
        } catch (\Exception $e) {
            return $this->frontendRedirect(null, 'social_auth_failed');
        }

        $user = User::where('email', $socialUser->getEmail())->first();

        if (!$user) {
            $user = User::create([
                'name' => $socialUser->getName() ?? $socialUser->getNickname() ?? 'User',
                'email' => $socialUser->getEmail(),
                'password' => bcrypt(Str::random(32)),
                'role' => 'student',
                'avatar' => $socialUser->getAvatar(),
                'provider' => $provider,
                'provider_id' => $socialUser->getId(),
            ]);
        }

        if (!$user->is_active) {
            return $this->frontendRedirect(null, 'account_deactivated');
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        // If the user doesn't have avatar from social, update it
        if (!$user->avatar && $socialUser->getAvatar()) {
            $user->update(['avatar' => $socialUser->getAvatar()]);
        }

        return $this->frontendRedirect($token, 'success', $user);
    }

    private function frontendRedirect(?string $token, string $status, ?User $user = null): RedirectResponse
    {
        $frontendUrl = config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173'));
        $params = ['status' => $status];

        if ($token && $user) {
            $params['token'] = $token;
            $params['user'] = json_encode(new UserResource($user));
        }

        return redirect()->to($frontendUrl . '/auth/callback?' . http_build_query($params));
    }
}
