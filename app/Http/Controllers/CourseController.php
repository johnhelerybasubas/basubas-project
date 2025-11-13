<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CourseController extends Controller
{
    /**
     * Display a listing of courses
     */
    public function index()
    {
        $courses = Course::with('department')
            ->where('is_active', true)
            ->get()
            ->map(function ($course) {
                return [
                    'id' => $course->id,
                    'name' => $course->name,
                    'code' => $course->code,
                    'description' => $course->description,
                    'duration' => $course->duration ?? 'N/A',
                    'credits' => $course->credits ?? 0,
                    'department_id' => $course->department_id,
                    'department_name' => $course->department ? $course->department->name : 'N/A',
                    'units' => $course->units,
                    'student_count' => Student::where('course', $course->name)->count(),
                    'created_at' => $course->created_at,
                    'updated_at' => $course->updated_at,
                ];
            });

        return response()->json([
            'success' => true,
            'courses' => $courses
        ]);
    }

    /**
     * Store a newly created course
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:courses,name',
            'code' => 'required|string|max:20|unique:courses,code',
            'description' => 'nullable|string',
            'duration' => 'nullable|string|max:50',
            'credits' => 'nullable|integer|min:0',
            'department_id' => 'nullable|exists:departments,id',
            'units' => 'nullable|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $course = Course::create([
            'name' => $request->name,
            'code' => $request->code,
            'description' => $request->description,
            'duration' => $request->duration,
            'credits' => $request->credits,
            'department_id' => $request->department_id,
            'units' => $request->units ?? 3,
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Course created successfully',
            'course' => $course
        ], 201);
    }

    /**
     * Display the specified course
     */
    public function show($id)
    {
        $course = Course::with('department')->find($id);

        if (!$course) {
            return response()->json([
                'success' => false,
                'message' => 'Course not found'
            ], 404);
        }

        $courseData = [
            'id' => $course->id,
            'name' => $course->name,
            'code' => $course->code,
            'description' => $course->description,
            'duration' => $course->duration,
            'credits' => $course->credits,
            'department_id' => $course->department_id,
            'department_name' => $course->department ? $course->department->name : 'N/A',
            'units' => $course->units,
            'is_active' => $course->is_active,
            'student_count' => Student::where('course', $course->name)->count(),
            'created_at' => $course->created_at,
            'updated_at' => $course->updated_at,
        ];

        return response()->json([
            'success' => true,
            'course' => $courseData
        ]);
    }

    /**
     * Update the specified course
     */
    public function update(Request $request, $id)
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json([
                'success' => false,
                'message' => 'Course not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:courses,name,' . $id,
            'code' => 'required|string|max:20|unique:courses,code,' . $id,
            'description' => 'nullable|string',
            'duration' => 'nullable|string|max:50',
            'credits' => 'nullable|integer|min:0',
            'department_id' => 'nullable|exists:departments,id',
            'units' => 'nullable|integer|min:1|max:10',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Store old course name for updating students
        $oldCourseName = $course->name;

        $course->update([
            'name' => $request->name,
            'code' => $request->code,
            'description' => $request->description,
            'duration' => $request->duration,
            'credits' => $request->credits,
            'department_id' => $request->department_id,
            'units' => $request->units ?? $course->units,
        ]);

        // Update all students with this course if name changed
        if ($oldCourseName !== $request->name) {
            Student::where('course', $oldCourseName)
                ->update(['course' => $request->name]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Course updated successfully',
            'course' => $course
        ]);
    }

    /**
     * Archive the specified course (soft delete)
     */
    public function archive($id)
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json([
                'success' => false,
                'message' => 'Course not found'
            ], 404);
        }

        // Check if there are students enrolled in this course
        $studentCount = Student::where('course', $course->name)
            ->where('is_archived', false)
            ->count();

        if ($studentCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot archive course. There are {$studentCount} active student(s) enrolled in this course."
            ], 400);
        }

        $course->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Course archived successfully'
        ]);
    }

    /**
     * Restore an archived course
     */
    public function restore($id)
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json([
                'success' => false,
                'message' => 'Course not found'
            ], 404);
        }

        $course->update(['is_active' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Course restored successfully'
        ]);
    }

    /**
     * Get all archived courses
     */
    public function archived()
    {
        $courses = Course::where('is_active', false)->get();

        return response()->json([
            'success' => true,
            'courses' => $courses
        ]);
    }

    /**
     * Delete the specified course permanently
     */
    public function destroy($id)
    {
        $course = Course::find($id);

        if (!$course) {
            return response()->json([
                'success' => false,
                'message' => 'Course not found'
            ], 404);
        }

        // Check if there are any students with this course
        $studentCount = Student::where('course', $course->name)->count();

        if ($studentCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete course. There are {$studentCount} student(s) associated with this course."
            ], 400);
        }

        $course->delete();

        return response()->json([
            'success' => true,
            'message' => 'Course deleted permanently'
        ]);
    }
}
