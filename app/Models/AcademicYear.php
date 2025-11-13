<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcademicYear extends Model
{
    use HasFactory;

    protected $fillable = [
        'year',
        'start_date',
        'end_date',
        'is_current'
    ];

    protected $casts = [
        'is_current' => 'boolean'
    ];

    protected $dates = [
        'start_date',
        'end_date'
    ];
}
