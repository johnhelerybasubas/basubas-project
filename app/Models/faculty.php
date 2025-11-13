<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class faculty extends Model
{
    use HasFactory;

    protected $fillable = [
        'first_name',
        'middle_name',
        'last_name',
        'date_of_birth',
        'sex',
        'employee_id',
        'faculty_rank',
        'department',
        'employment_type',
        'date_hired',
        'email',
        'phone',
        'address',
        'profile_picture',
        'is_archived'
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'date_hired' => 'date',
        'is_archived' => 'boolean'
    ];
}
