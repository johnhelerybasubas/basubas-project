<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class student extends Model
{
    use HasFactory;

    protected $fillable = [
        'first_name',
        'middle_name',
        'last_name',
        'date_of_birth',
        'sex',
        'student_id',
        'course',
        'department',
        'year_level',
        'date_enrolled',
        'email',
        'phone',
        'address',
        'profile_picture',
        'is_archived'
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'date_enrolled' => 'date',
        'is_archived' => 'boolean'
    ];
}
