<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ArchiveController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\AcademicYearController;
use App\Http\Controllers\ProfileController;

Route::get('/contacts', [ContactController::class, 'index']);
Route::post('/contacts', [ContactController::class, 'store']);
Route::put('/contacts/{id}', [ContactController::class, 'update']);
Route::delete('/contacts/{id}', [ContactController::class, 'destroy']);

// Dashboard routes
Route::get('/dashboard/stats', [DashboardController::class, 'getStats']);
Route::get('/dashboard/data', [DashboardController::class, 'getDashboardData']);
Route::get('/dashboard/students-per-course', [DashboardController::class, 'getStudentsPerCourse']);
Route::get('/dashboard/faculty-per-department', [DashboardController::class, 'getFacultyPerDepartment']);
Route::get('/dashboard/students-per-department', [DashboardController::class, 'getStudentsPerDepartment']);

// Archive routes
Route::get('/archives', [ArchiveController::class, 'index']);
Route::get('/archives/stats', [ArchiveController::class, 'stats']);
Route::post('/archives/{type}/{id}/restore', [ArchiveController::class, 'restore']);
Route::delete('/archives/{type}/{id}', [ArchiveController::class, 'destroy']);

// Student routes
Route::get('/students', [StudentController::class, 'index']);
Route::post('/students', [StudentController::class, 'store']);
Route::get('/students/{id}', [StudentController::class, 'show']);
Route::put('/students/{id}', [StudentController::class, 'update']);
Route::delete('/students/{id}', [StudentController::class, 'destroy']);
Route::post('/students/{id}/archive', [StudentController::class, 'archive']);
Route::post('/students/{id}/restore', [StudentController::class, 'restore']);
Route::get('/students/archived/list', [StudentController::class, 'archived']);

// Faculty routes
Route::get('/faculties', [FacultyController::class, 'index']);
Route::post('/faculties', [FacultyController::class, 'store']);
Route::get('/faculties/{id}', [FacultyController::class, 'show']);
Route::put('/faculties/{id}', [FacultyController::class, 'update']);
Route::delete('/faculties/{id}', [FacultyController::class, 'destroy']);
Route::post('/faculties/{id}/archive', [FacultyController::class, 'archive']);
Route::post('/faculties/{id}/restore', [FacultyController::class, 'restore']);
Route::get('/faculties/archived/list', [FacultyController::class, 'archived']);

// Report routes
Route::get('/reports/students', [ReportController::class, 'getStudentReport']);
Route::get('/reports/faculty', [ReportController::class, 'getFacultyReport']);
Route::get('/reports/students/export', [ReportController::class, 'exportStudentReport']);
Route::get('/reports/faculty/export', [ReportController::class, 'exportFacultyReport']);

// Course routes
Route::get('/courses', [CourseController::class, 'index']);
Route::post('/courses', [CourseController::class, 'store']);
Route::get('/courses/{id}', [CourseController::class, 'show']);
Route::put('/courses/{id}', [CourseController::class, 'update']);
Route::delete('/courses/{id}', [CourseController::class, 'destroy']);
Route::post('/courses/{id}/archive', [CourseController::class, 'archive']);
Route::post('/courses/{id}/restore', [CourseController::class, 'restore']);
Route::get('/courses/archived/list', [CourseController::class, 'archived']);

// Department routes
Route::get('/departments', [DepartmentController::class, 'index']);
Route::post('/departments', [DepartmentController::class, 'store']);
Route::get('/departments/{id}', [DepartmentController::class, 'show']);
Route::put('/departments/{id}', [DepartmentController::class, 'update']);
Route::delete('/departments/{id}', [DepartmentController::class, 'destroy']);
Route::post('/departments/{id}/archive', [DepartmentController::class, 'archive']);
Route::post('/departments/{id}/restore', [DepartmentController::class, 'restore']);
Route::get('/departments/archived/list', [DepartmentController::class, 'archived']);

// Academic Year routes
Route::get('/academic-years', [AcademicYearController::class, 'index']);
Route::post('/academic-years', [AcademicYearController::class, 'store']);
Route::get('/academic-years/{id}', [AcademicYearController::class, 'show']);
Route::put('/academic-years/{id}', [AcademicYearController::class, 'update']);
Route::delete('/academic-years/{id}', [AcademicYearController::class, 'destroy']);

// Profile routes (protected by Sanctum authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user/profile', [ProfileController::class, 'show']);
    Route::put('/user/profile', [ProfileController::class, 'update']);
    Route::post('/user/profile-picture', [ProfileController::class, 'uploadProfilePicture']);
    Route::put('/user/change-password', [ProfileController::class, 'changePassword']);
});

