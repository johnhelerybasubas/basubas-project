<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Student;
use App\Models\Faculty;
use Illuminate\Support\Facades\Storage;

class ArchiveController extends Controller
{
    /**
     * Get all archived records (students and faculty combined)
     */
    public function index(Request $request)
    {
        try {
            $search = $request->input('search', '');
            $course = $request->input('course', '');
            $department = $request->input('department', '');

            // Get archived students
            $students = Student::where('is_archived', true)
                ->when($search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('first_name', 'like', "%{$search}%")
                          ->orWhere('last_name', 'like', "%{$search}%")
                          ->orWhere('student_id', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%");
                    });
                })
                ->when($course && $course !== 'All Courses', function ($query, $course) {
                    $query->where('course', $course);
                })
                ->when($department && $department !== 'All Departments', function ($query, $department) {
                    $query->where('department', $department);
                })
                ->get()
                ->map(function ($student) {
                    return [
                        'id' => $student->id,
                        'type' => 'student',
                        'name' => trim("{$student->first_name} {$student->middle_name} {$student->last_name}"),
                        'identifier' => $student->student_id,
                        'course' => $student->course,
                        'department' => $student->department,
                        'email' => $student->email,
                        'phone' => $student->phone,
                        'archived_at' => $student->updated_at,
                        'data' => $student
                    ];
                });

            // Get archived faculty
            $faculties = Faculty::where('is_archived', true)
                ->when($search, function ($query, $search) {
                    $query->where(function ($q) use ($search) {
                        $q->where('first_name', 'like', "%{$search}%")
                          ->orWhere('last_name', 'like', "%{$search}%")
                          ->orWhere('employee_id', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%");
                    });
                })
                ->when($course && $course !== 'All Courses', function ($query, $course) {
                    // Faculty might teach courses, but we filter by faculty_rank instead
                    $query->where('faculty_rank', $course);
                })
                ->when($department && $department !== 'All Departments', function ($query, $department) {
                    $query->where('department', $department);
                })
                ->get()
                ->map(function ($faculty) {
                    return [
                        'id' => $faculty->id,
                        'type' => 'faculty',
                        'name' => trim("{$faculty->first_name} {$faculty->middle_name} {$faculty->last_name}"),
                        'identifier' => $faculty->employee_id,
                        'course' => $faculty->faculty_rank, // Using faculty rank as "course"
                        'department' => $faculty->department,
                        'email' => $faculty->email,
                        'phone' => $faculty->phone,
                        'archived_at' => $faculty->updated_at,
                        'data' => $faculty
                    ];
                });

            // Combine and sort by archived date
            $archivedRecords = $students->concat($faculties)
                ->sortByDesc('archived_at')
                ->values();

            return response()->json([
                'success' => true,
                'data' => $archivedRecords,
                'stats' => [
                    'total' => $archivedRecords->count(),
                    'students' => $students->count(),
                    'faculty' => $faculties->count()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch archived records',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Restore an archived record
     */
    public function restore(Request $request, $type, $id)
    {
        try {
            if ($type === 'student') {
                $record = Student::findOrFail($id);
                $record->is_archived = false;
                $record->save();
                
                return response()->json([
                    'success' => true,
                    'message' => 'Student restored successfully'
                ]);
            } elseif ($type === 'faculty') {
                $record = Faculty::findOrFail($id);
                $record->is_archived = false;
                $record->save();
                
                return response()->json([
                    'success' => true,
                    'message' => 'Faculty member restored successfully'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Invalid record type'
            ], 400);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to restore record',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Permanently delete an archived record
     */
    public function destroy(Request $request, $type, $id)
    {
        try {
            if ($type === 'student') {
                $record = Student::findOrFail($id);
                
                // Delete profile picture if exists
                if ($record->profile_picture) {
                    Storage::disk('public')->delete($record->profile_picture);
                }
                
                $record->delete();
                
                return response()->json([
                    'success' => true,
                    'message' => 'Student deleted permanently'
                ]);
            } elseif ($type === 'faculty') {
                $record = Faculty::findOrFail($id);
                
                // Delete profile picture if exists
                if ($record->profile_picture) {
                    Storage::disk('public')->delete($record->profile_picture);
                }
                
                $record->delete();
                
                return response()->json([
                    'success' => true,
                    'message' => 'Faculty member deleted permanently'
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Invalid record type'
            ], 400);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete record',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get archive statistics
     */
    public function stats()
    {
        try {
            $stats = [
                'total_archived' => Student::where('is_archived', true)->count() + 
                                   Faculty::where('is_archived', true)->count(),
                'archived_students' => Student::where('is_archived', true)->count(),
                'archived_faculty' => Faculty::where('is_archived', true)->count(),
                'recent_archives' => []
            ];

            // Get recent archives (last 10)
            $recentStudents = Student::where('is_archived', true)
                ->orderBy('updated_at', 'desc')
                ->limit(5)
                ->get()
                ->map(function ($s) {
                    return [
                        'type' => 'student',
                        'name' => "{$s->first_name} {$s->last_name}",
                        'date' => $s->updated_at
                    ];
                });

            $recentFaculty = Faculty::where('is_archived', true)
                ->orderBy('updated_at', 'desc')
                ->limit(5)
                ->get()
                ->map(function ($f) {
                    return [
                        'type' => 'faculty',
                        'name' => "{$f->first_name} {$f->last_name}",
                        'date' => $f->updated_at
                    ];
                });

            $stats['recent_archives'] = $recentStudents->concat($recentFaculty)
                ->sortByDesc('date')
                ->take(10)
                ->values();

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
}
