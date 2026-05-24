<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Api\NotificationController;
use App\Models\ContactMessage;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $msg = ContactMessage::create($validated);
                );
            } catch (\Exception $e) {
                // Log error but don't fail the request
            }
        }

        // Notify all admins
        $adminIds = User::where('role', 'admin')->pluck('id');
        foreach ($adminIds as $adminId) {
            NotificationController::send($adminId, 'info',
                'Шинэ холбоо барих: ' . $validated['subject'],
                $validated['name'] . ' (' . $validated['email'] . ')',
                '/admin/contacts'
            );
        }

        return response()->json([
            'message' => 'Таны мессеж илгээгдлээ. Бид тун удахгүй холбогдох болно.',
        ], 201);
    }
}
