<?php

namespace App\Services;

use App\Models\AdminActivity;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class AuditService
{
    public function log(User $user, string $action, ?Model $model = null, ?array $data = null): void
    {
        AdminActivity::create([
            'user_id' => $user->id,
            'action' => $action,
            'model_type' => $model ? get_class($model) : null,
            'model_id' => $model?->getKey(),
            'data' => $data,
        ]);
    }
}
