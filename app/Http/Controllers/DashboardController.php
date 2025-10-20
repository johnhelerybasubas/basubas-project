<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Student;
use App\Models\Faculty;
use App\Models\Course;
use App\Models\Department;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics
     */
    public function getStats()
    {
        try {
            $stats = [
                'total_students' => Student::where('is_archived', false)->count(),
                'total_faculty' => Faculty::where('is_archived', false)->count(),
                'total_courses' => Course::where('is_active', true)->count(),
                'total_departments' => Department::where('is_active', true)->count(),
                'archived_students' => Student::where('is_archived', true)->count(),
                'archived_faculty' => Faculty::where('is_archived', true)->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch statistics',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get students per course
     */
    public function getStudentsPerCourse()
    {
        try {
            $studentsPerCourse = Student::select('course', DB::raw('count(*) as count'))
                ->where('is_archived', false)
                ->groupBy('course')
                ->orderBy('count', 'desc')
                ->limit(10)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $studentsPerCourse
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch students per course',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get faculty per department
     */
    public function getFacultyPerDepartment()
    {
        try {
            $facultyPerDept = Faculty::select('department', DB::raw('count(*) as count'))
                ->where('is_archived', false)
                ->groupBy('department')
                ->orderBy('count', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $facultyPerDept
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch faculty per department',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get students per department
     */
    public function getStudentsPerDepartment()
    {
        try {
            $studentsPerDept = Student::select('department', DB::raw('count(*) as count'))
                ->where('is_archived', false)
                ->groupBy('department')
                ->orderBy('count', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $studentsPerDept
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch students per department',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get comprehensive dashboard data
     */
    public function getDashboardData()
    {
        try {
            $data = [
                'stats' => [
                    'total_students' => Student::where('is_archived', false)->count(),
                    'total_faculty' => Faculty::where('is_archived', false)->count(),
                    'total_courses' => Course::where('is_active', true)->count(),
                    'total_departments' => Department::where('is_active', true)->count(),
                ],
                'students_per_course' => Student::select('course', DB::raw('count(*) as count'))
                    ->where('is_archived', false)
                    ->whereNotNull('course')
                    ->groupBy('course')
                    ->orderBy('count', 'desc')
                    ->limit(10)
                    ->get(),
                'faculty_per_department' => Faculty::select('department', DB::raw('count(*) as count'))
                    ->where('is_archived', false)
                    ->whereNotNull('department')
                    ->groupBy('department')
                    ->orderBy('count', 'desc')
                    ->get(),
                'students_per_department' => Student::select('department', DB::raw('count(*) as count'))
                    ->where('is_archived', false)
                    ->whereNotNull('department')
                    ->groupBy('department')
                    ->orderBy('count', 'desc')
                    ->get(),
            ];

            return response()->json([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch dashboard data',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
