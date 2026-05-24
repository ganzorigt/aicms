<?php

namespace App\Services;

use App\Models\Menu;

class MenuService
{
    public function buildTree($items = null, $parentId = null): array
    {
        if ($items === null) {
            $items = Menu::where('is_active', true)->orderBy('sort_order')->get();
        }

        $branch = [];
        foreach ($items as $item) {
            if ($item->parent_id == $parentId) {
                $children = $this->buildTree($items, $item->id);
                $branch[] = [
                    'id' => $item->id,
                    'label' => $item->label,
                    'url' => $item->url,
                    'children' => $children,
                ];
            }
        }
        return $branch;
    }

    public function reorder(array $items): void
    {
        foreach ($items as $item) {
            Menu::where('id', $item['id'])->update([
                'parent_id' => $item['parent_id'] ?? null,
                'sort_order' => $item['sort_order'] ?? 0,
            ]);
        }
    }
}
