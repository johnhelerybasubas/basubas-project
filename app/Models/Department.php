<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'description',
        'head_name',
        'email',
        'phone',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    // Relationship with Courses
    public function courses()
    {
        return $this->hasMany(Course::class);
    }

    // Relationship with Students (if needed later)
    public function students()
    {
        return $this->hasMany(Student::class, 'department', 'name');
    }

    // Relationship with Faculty (if needed later)
    public function faculties()
    {
        return $this->hasMany(Faculty::class, 'department', 'name');
    }
}
