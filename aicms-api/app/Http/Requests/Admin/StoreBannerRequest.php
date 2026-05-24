<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreBannerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image_url' => 'required|string|max:2048',
            'link' => 'nullable|string|max:2048',
            'position' => 'nullable|string|max:100',
            'is_active' => 'nullable|boolean',
        ];
    }
}
