<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Student;
use App\Models\Faculty;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DepartmentController extends Controller
{
    /**
     * Display a listing of departments
     */
    public function index()
    {
        $departments = Department::where('is_active', true)
            ->get()
            ->map(function ($dept) {
                return [
                    'id' => $dept->id,
                    'name' => $dept->name,
                    'code' => $dept->code,
                    'head' => $dept->head_name ?? 'Not Assigned',
                    'description' => $dept->description,
                    'email' => $dept->email,
                    'phone' => $dept->phone,
                    'facultyCount' => Faculty::where('department', $dept->name)
                        ->where('is_archived', false)
                        ->count(),
                    'studentCount' => Student::where('department', $dept->name)
                        ->where('is_archived', false)
                        ->count(),
                    'courseCount' => $dept->courses()->where('is_active', true)->count(),
                    'created_at' => $dept->created_at,
                    'updated_at' => $dept->updated_at,
                ];
            });

        return response()->json([
            'success' => true,
            'departments' => $departments
        ]);
    }

    /**
     * Store a newly created department
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:departments,name',
            'code' => 'required|string|max:20|unique:departments,code',
            'description' => 'nullable|string',
            'head_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $department = Department::create([
            'name' => $request->name,
            'code' => $request->code,
            'description' => $request->description,
            'head_name' => $request->head_name,
            'email' => $request->email,
            'phone' => $request->phone,
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Department created successfully',
            'department' => $department
        ], 201);
    }

    /**
     * Display the specified department
     */
    public function show($id)
    {
        $department = Department::find($id);

        if (!$department) {
            return response()->json([
                'success' => false,
                'message' => 'Department not found'
            ], 404);
        }

        $deptData = [
            'id' => $department->id,
            'name' => $department->name,
            'code' => $department->code,
            'head' => $department->head_name ?? 'Not Assigned',
            'description' => $department->description,
            'email' => $department->email,
            'phone' => $department->phone,
            'is_active' => $department->is_active,
            'facultyCount' => Faculty::where('department', $department->name)
                ->where('is_archived', false)
                ->count(),
            'studentCount' => Student::where('department', $department->name)
                ->where('is_archived', false)
                ->count(),
            'courseCount' => $department->courses()->where('is_active', true)->count(),
            'created_at' => $department->created_at,
            'updated_at' => $department->updated_at,
        ];

        return response()->json([
            'success' => true,
            'department' => $deptData
        ]);
    }

    /**
     * Update the specified department
     */
    public function update(Request $request, $id)
    {
        $department = Department::find($id);

        if (!$department) {
            return response()->json([
                'success' => false,
                'message' => 'Department not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255|unique:departments,name,' . $id,
            'code' => 'required|string|max:20|unique:departments,code,' . $id,
            'description' => 'nullable|string',
            'head_name' => 'nullable|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        // Store old department name for updating students and faculty
        $oldDeptName = $department->name;

        $department->update([
            'name' => $request->name,
            'code' => $request->code,
            'description' => $request->description,
            'head_name' => $request->head_name,
            'email' => $request->email,
            'phone' => $request->phone,
        ]);

        // Update all students and faculty with this department if name changed
        if ($oldDeptName !== $request->name) {
            Student::where('department', $oldDeptName)
                ->update(['department' => $request->name]);
            
            Faculty::where('department', $oldDeptName)
                ->update(['department' => $request->name]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Department updated successfully',
            'department' => $department
        ]);
    }

    /**
     * Archive the specified department (soft delete)
     */
    public function archive($id)
    {
        $department = Department::find($id);

        if (!$department) {
            return response()->json([
                'success' => false,
                'message' => 'Department not found'
            ], 404);
        }

        // Check if there are active students or faculty in this department
        $studentCount = Student::where('department', $department->name)
            ->where('is_archived', false)
            ->count();
        
        $facultyCount = Faculty::where('department', $department->name)
            ->where('is_archived', false)
            ->count();

        if ($studentCount > 0 || $facultyCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot archive department. There are {$studentCount} active student(s) and {$facultyCount} active faculty member(s) in this department."
            ], 400);
        }

        $department->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Department archived successfully'
        ]);
    }

    /**
     * Restore an archived department
     */
    public function restore($id)
    {
        $department = Department::find($id);

        if (!$department) {
            return response()->json([
                'success' => false,
                'message' => 'Department not found'
            ], 404);
        }

        $department->update(['is_active' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Department restored successfully'
        ]);
    }

    /**
     * Get all archived departments
     */
    public function archived()
    {
        $departments = Department::where('is_active', false)->get();

        return response()->json([
            'success' => true,
            'departments' => $departments
        ]);
    }

    /**
     * Delete the specified department permanently
     */
    public function destroy($id)
    {
        $department = Department::find($id);

        if (!$department) {
            return response()->json([
                'success' => false,
                'message' => 'Department not found'
            ], 404);
        }

        // Check if there are any students or faculty in this department
        $studentCount = Student::where('department', $department->name)->count();
        $facultyCount = Faculty::where('department', $department->name)->count();

        if ($studentCount > 0 || $facultyCount > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete department. There are {$studentCount} student(s) and {$facultyCount} faculty member(s) associated with this department."
            ], 400);
        }

        $department->delete();

        return response()->json([
            'success' => true,
            'message' => 'Department deleted permanently'
        ]);
    }
}
