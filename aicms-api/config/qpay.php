<?php

return [
    'base_url' => env('QPAY_BASE_URL', 'https://api.qpay.mn/v1'),
    'api_key' => env('QPAY_API_KEY'),
    'secret_key' => env('QPAY_SECRET_KEY'),
    'callback_url' => env('QPAY_CALLBACK_URL', '/api/payment/callback'),
    'commission_rate' => env('QPAY_COMMISSION_RATE', 10),
];
