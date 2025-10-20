<?php

namespace App\Http\Controllers;

use App\Models\faculty;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class FacultyController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        $query = faculty::query()->where('is_archived', false);

        // Search functionality
        if ($request->has('search') && $request->search != '') {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('employee_id', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filter by department
        if ($request->has('department') && $request->department != 'All Departments') {
            $query->where('department', $request->department);
        }

        // Filter by faculty rank
        if ($request->has('rank') && $request->rank != 'All Ranks') {
            $query->where('faculty_rank', $request->rank);
        }

        $faculties = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $faculties
        ]);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'last_name' => 'required|string|max:255',
            'date_of_birth' => 'required|date',
            'sex' => 'required|in:Male,Female',
            'employee_id' => 'required|string|unique:faculties,employee_id',
            'faculty_rank' => 'required|string',
            'department' => 'required|string',
            'date_hired' => 'required|date',
            'email' => 'required|email|unique:faculties,email',
            'phone' => 'required|string',
            'address' => 'required|string',
            'profile_picture' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->except('profile_picture');

        // Handle profile picture upload
        if ($request->hasFile('profile_picture')) {
            $file = $request->file('profile_picture');
            $filename = time() . '_' . $file->getClientOriginalName();
            $path = $file->storeAs('faculties', $filename, 'public');
            $data['profile_picture'] = $path;
        }

        $faculty = faculty::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Faculty member added successfully',
            'data' => $faculty
        ], 201);
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show($id)
    {
        $faculty = faculty::find($id);

        if (!$faculty) {
            return response()->json([
                'success' => false,
                'message' => 'Faculty member not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $faculty
        ]);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, $id)
    {
        $faculty = faculty::find($id);

        if (!$faculty) {
            return response()->json([
                'success' => false,
                'message' => 'Faculty member not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'last_name' => 'required|string|max:255',
            'date_of_birth' => 'required|date',
            'sex' => 'required|in:Male,Female',
            'employee_id' => 'required|string|unique:faculties,employee_id,' . $id,
            'faculty_rank' => 'required|string',
            'department' => 'required|string',
            'date_hired' => 'required|date',
            'email' => 'required|email|unique:faculties,email,' . $id,
            'phone' => 'required|string',
            'address' => 'required|string',
            'profile_picture' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->except('profile_picture');

        // Handle profile picture upload
        if ($request->hasFile('profile_picture')) {
            // Delete old profile picture
            if ($faculty->profile_picture) {
                Storage::disk('public')->delete($faculty->profile_picture);
            }

            $file = $request->file('profile_picture');
            $filename = time() . '_' . $file->getClientOriginalName();
            $path = $file->storeAs('faculties', $filename, 'public');
            $data['profile_picture'] = $path;
        }

        $faculty->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Faculty member updated successfully',
            'data' => $faculty
        ]);
    }

    /**
     * Archive the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function archive($id)
    {
        $faculty = faculty::find($id);

        if (!$faculty) {
            return response()->json([
                'success' => false,
                'message' => 'Faculty member not found'
            ], 404);
        }

        $faculty->update(['is_archived' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Faculty member archived successfully'
        ]);
    }

    /**
     * Get archived faculty members.
     *
     * @return \Illuminate\Http\Response
     */
    public function archived()
    {
        $faculties = faculty::where('is_archived', true)->orderBy('updated_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $faculties
        ]);
    }

    /**
     * Restore archived faculty member.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function restore($id)
    {
        $faculty = faculty::find($id);

        if (!$faculty) {
            return response()->json([
                'success' => false,
                'message' => 'Faculty member not found'
            ], 404);
        }

        $faculty->update(['is_archived' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Faculty member restored successfully'
        ]);
    }

    /**
     * Remove the specified resource from storage permanently.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroy($id)
    {
        $faculty = faculty::find($id);

        if (!$faculty) {
            return response()->json([
                'success' => false,
                'message' => 'Faculty member not found'
            ], 404);
        }

        // Delete profile picture if exists
        if ($faculty->profile_picture) {
            Storage::disk('public')->delete($faculty->profile_picture);
        }

        $faculty->delete();

        return response()->json([
            'success' => true,
            'message' => 'Faculty member deleted permanently'
        ]);
    }
}
