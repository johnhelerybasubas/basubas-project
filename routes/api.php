<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ArchiveController;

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
