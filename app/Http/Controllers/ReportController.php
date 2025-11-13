<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Student;
use App\Models\Faculty;
use App\Models\Course;
use App\Models\Department;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Format year level to ordinal string
     */
    private function formatYearLevel($yearLevel)
    {
        // If already formatted (e.g., "3rd Year"), return as is
        if (strpos($yearLevel, 'Year') !== false) {
            return $yearLevel;
        }
        
        // Otherwise format the number
        $suffixes = ['th', 'st', 'nd', 'rd', 'th'];
        $yearInt = (int) $yearLevel;
        
        if ($yearInt >= 1 && $yearInt <= 4) {
            $suffix = $suffixes[$yearInt];
            return $yearInt . $suffix . ' Year';
        }
        
        return $yearLevel . 'th Year';
    }

    /**
     * Get student report data
     */
    public function getStudentReport(Request $request)
    {
        try {
            $course = $request->query('course', 'All Courses');
            $yearLevel = $request->query('yearLevel', 'All Years');
            $search = $request->query('search', '');

            // Get summary data grouped by course and year level
            $summary = Student::select(
                'course',
                'year_level',
                DB::raw('COUNT(*) as count')
            )
                ->where('is_archived', false)
                ->groupBy('course', 'year_level')
                ->get();

            // Get all courses from the database dynamically
            $coursesFromDB = Course::orderBy('name')->get();
            $courses = $coursesFromDB->pluck('name')->toArray();

            // If no courses in database, use empty array
            if (empty($courses)) {
                $courses = [];
            }

            $reportDetails = [];
            foreach ($courses as $courseName) {
                $reportDetails[$courseName] = [
                    'course' => $courseName,
                    'year1' => 0,
                    'year2' => 0,
                    'year3' => 0,
                    'year4' => 0,
                    'total' => 0
                ];
            }

            // Fill in the counts
            foreach ($summary as $item) {
                if (isset($reportDetails[$item->course])) {
                    // Extract year number from formats like "3rd Year", "1st Year", or just "3"
                    $yearNum = (int) filter_var($item->year_level, FILTER_SANITIZE_NUMBER_INT);
                    $yearKey = 'year' . $yearNum;
                    
                    if (isset($reportDetails[$item->course][$yearKey])) {
                        $reportDetails[$item->course][$yearKey] = $item->count;
                        $reportDetails[$item->course]['total'] += $item->count;
                    }
                }
            }

            // Calculate grand totals
            $grandTotal = [
                'course' => 'Grand Total',
                'year1' => 0,
                'year2' => 0,
                'year3' => 0,
                'year4' => 0,
                'total' => 0
            ];

            foreach ($reportDetails as $detail) {
                $grandTotal['year1'] += $detail['year1'];
                $grandTotal['year2'] += $detail['year2'];
                $grandTotal['year3'] += $detail['year3'];
                $grandTotal['year4'] += $detail['year4'];
                $grandTotal['total'] += $detail['total'];
            }

            // Get detailed student records with filters
            $studentsQuery = Student::where('is_archived', false);

            if ($course !== 'All Courses') {
                $studentsQuery->where('course', $course);
            }

            if ($yearLevel !== 'All Years') {
                // The year_level in database might be stored as "1st Year", "2nd Year", etc.
                $studentsQuery->where('year_level', $yearLevel);
            }

            if ($search) {
                $studentsQuery->where(function($query) use ($search) {
                    $query->where('student_id', 'like', '%' . $search . '%')
                          ->orWhere('first_name', 'like', '%' . $search . '%')
                          ->orWhere('last_name', 'like', '%' . $search . '%')
                          ->orWhereRaw("CONCAT(first_name, ' ', last_name) like ?", ['%' . $search . '%']);
                });
            }

            $students = $studentsQuery->get()->map(function($student) {
                return [
                    'id' => $student->id,
                    'student_id' => $student->student_id,
                    'name' => $student->first_name . ' ' . ($student->middle_name ? $student->middle_name . ' ' : '') . $student->last_name,
                    'course' => $student->course,
                    'year_level' => $this->formatYearLevel($student->year_level),
                    'email' => $student->email,
                    'contact' => $student->phone
                ];
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'summary' => array_values($reportDetails),
                    'grandTotal' => $grandTotal,
                    'records' => $students,
                    'recordCount' => $students->count()
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching student report: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get faculty report data
     */
    public function getFacultyReport(Request $request)
    {
        try {
            $department = $request->query('department', 'All Departments');
            $facultyRank = $request->query('facultyRank', 'All Ranks');
            $search = $request->query('search', '');

            // Get summary data grouped by department and employment type
            $summary = Faculty::select(
                'department',
                'employment_type',
                DB::raw('COUNT(*) as count')
            )
                ->where('is_archived', false)
                ->groupBy('department', 'employment_type')
                ->get();

            // Get all departments from the database dynamically
            $departmentsFromDB = Department::orderBy('name')->get();
            $departments = $departmentsFromDB->pluck('name')->toArray();

            // If no departments in database, use empty array
            if (empty($departments)) {
                $departments = [];
            }

            $reportDetails = [];
            foreach ($departments as $deptName) {
                $reportDetails[$deptName] = [
                    'department' => $deptName,
                    'fullTime' => 0,
                    'partTime' => 0,
                    'total' => 0
                ];
            }

            // Fill in the counts
            foreach ($summary as $item) {
                if (isset($reportDetails[$item->department])) {
                    if ($item->employment_type === 'Full-Time') {
                        $reportDetails[$item->department]['fullTime'] = $item->count;
                    } elseif ($item->employment_type === 'Part-Time') {
                        $reportDetails[$item->department]['partTime'] = $item->count;
                    }
                    $reportDetails[$item->department]['total'] += $item->count;
                }
            }

            // Calculate grand totals
            $grandTotal = [
                'department' => 'Grand Total',
                'fullTime' => 0,
                'partTime' => 0,
                'total' => 0
            ];

            foreach ($reportDetails as $detail) {
                $grandTotal['fullTime'] += $detail['fullTime'];
                $grandTotal['partTime'] += $detail['partTime'];
                $grandTotal['total'] += $detail['total'];
            }

            // Get detailed faculty records with filters
            $facultyQuery = Faculty::where('is_archived', false);

            if ($department !== 'All Departments') {
                $facultyQuery->where('department', $department);
            }

            if ($facultyRank !== 'All Ranks') {
                $facultyQuery->where('faculty_rank', $facultyRank);
            }

            if ($search) {
                $facultyQuery->where(function($query) use ($search) {
                    $query->where('employee_id', 'like', '%' . $search . '%')
                          ->orWhere('first_name', 'like', '%' . $search . '%')
                          ->orWhere('last_name', 'like', '%' . $search . '%')
                          ->orWhereRaw("CONCAT(first_name, ' ', last_name) like ?", ['%' . $search . '%']);
                });
            }

            $faculties = $facultyQuery->get()->map(function($faculty) {
                return [
                    'id' => $faculty->id,
                    'faculty_id' => $faculty->employee_id,
                    'name' => $faculty->first_name . ' ' . ($faculty->middle_name ? $faculty->middle_name . ' ' : '') . $faculty->last_name,
                    'department' => $faculty->department,
                    'position' => $faculty->faculty_rank,
                    'employment_type' => $faculty->employment_type,
                    'email' => $faculty->email,
                    'contact' => $faculty->phone
                ];
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'summary' => array_values($reportDetails),
                    'grandTotal' => $grandTotal,
                    'records' => $faculties,
                    'recordCount' => $faculties->count()
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching faculty report: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export student report to CSV
     */
    public function exportStudentReport(Request $request)
    {
        try {
            $course = $request->query('course', 'All Courses');
            $yearLevel = $request->query('yearLevel', 'All Years');

            $studentsQuery = Student::query();

            if ($course !== 'All Courses') {
                $studentsQuery->where('course', $course);
            }

            if ($yearLevel !== 'All Years') {
                $yearNumber = (int) filter_var($yearLevel, FILTER_SANITIZE_NUMBER_INT);
                $studentsQuery->where('year_level', $yearNumber);
            }

            $students = $studentsQuery->get();

            $filename = 'student_report_' . date('Y-m-d_H-i-s') . '.csv';
            
            header('Content-Type: text/csv');
            header('Content-Disposition: attachment; filename="' . $filename . '"');

            $output = fopen('php://output', 'w');
            
            // Add CSV headers
            fputcsv($output, ['Student ID', 'Name', 'Course', 'Year Level', 'Email', 'Contact']);

            // Add data
            foreach ($students as $student) {
                fputcsv($output, [
                    $student->student_id,
                    $student->first_name . ' ' . ($student->middle_name ? $student->middle_name . ' ' : '') . $student->last_name,
                    $student->course,
                    $this->formatYearLevel($student->year_level),
                    $student->email,
                    $student->phone
                ]);
            }

            fclose($output);
            exit;

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error exporting student report: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export faculty report to CSV
     */
    public function exportFacultyReport(Request $request)
    {
        try {
            $department = $request->query('department', 'All Departments');
            $facultyRank = $request->query('facultyRank', 'All Ranks');

            $facultyQuery = Faculty::where('is_archived', false);

            if ($department !== 'All Departments') {
                $facultyQuery->where('department', $department);
            }

            if ($facultyRank !== 'All Ranks') {
                $facultyQuery->where('faculty_rank', $facultyRank);
            }

            $faculties = $facultyQuery->get();

            $filename = 'faculty_report_' . date('Y-m-d_H-i-s') . '.csv';
            
            header('Content-Type: text/csv');
            header('Content-Disposition: attachment; filename="' . $filename . '"');

            $output = fopen('php://output', 'w');
            
            // Add CSV headers
            fputcsv($output, ['Faculty ID', 'Name', 'Department', 'Position', 'Employment Type', 'Email', 'Contact']);

            // Add data
            foreach ($faculties as $faculty) {
                fputcsv($output, [
                    $faculty->employee_id,
                    $faculty->first_name . ' ' . ($faculty->middle_name ? $faculty->middle_name . ' ' : '') . $faculty->last_name,
                    $faculty->department,
                    $faculty->faculty_rank,
                    $faculty->employment_type,
                    $faculty->email,
                    $faculty->phone
                ]);
            }

            fclose($output);
            exit;

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error exporting faculty report: ' . $e->getMessage()
            ], 500);
        }
    }
}
