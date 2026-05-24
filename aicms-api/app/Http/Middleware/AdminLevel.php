<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminLevel
{
    public function handle(Request $request, Closure $next, int $minLevel = 1)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'admin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        if (($user->admin_level ?? 1) < $minLevel) {
            return response()->json(['message' => 'Insufficient admin privileges'], 403);
        }

        return $next($request);
    }
}
