<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Analytics extends Model
{
    protected $fillable = ['url', 'page_title', 'referrer', 'country', 'city', 'device', 'browser', 'ip_hash'];

    protected $table = 'analytics';
}
