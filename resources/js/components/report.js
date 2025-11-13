import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportAPI } from '../services/api';
import * as XLSX from 'xlsx';

export default function Report() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('student');
  const [filters, setFilters] = useState({
    course: 'All Courses',
    department: 'All Departments',
    yearLevel: 'All Years',
    facultyRank: 'All Ranks'
  });
  const [loading, setLoading] = useState(false);
  const [studentData, setStudentData] = useState({
    summary: [],
    grandTotal: null,
    records: [],
    recordCount: 0
  });
  const [facultyData, setFacultyData] = useState({
    summary: [],
    grandTotal: null,
    records: [],
    recordCount: 0
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Dynamic courses and departments from backend
  const [courses, setCourses] = useState(['All Courses']);
  const [departments, setDepartments] = useState(['All Departments']);
  const yearLevels = ['All Years', '1st Year', '2nd Year', '3rd Year', '4th Year'];
  const facultyRanks = ['All Ranks', 'Assistant Professor', 'Associate Professor', 'Professor', 'Instructor', 'Lecturer'];

  // Fetch courses and departments on mount
  useEffect(() => {
    fetchCourses();
    fetchDepartments();
  }, []);

  // Fetch data when tab changes or filters change
  useEffect(() => {
    if (activeTab === 'student') {
      fetchStudentReport();
    } else {
      fetchFacultyReport();
    }
  }, [activeTab, filters, searchTerm]);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses');
      const data = await response.json();
      if (data.success) {
        setCourses(['All Courses', ...data.courses.map(course => course.name)]);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await fetch('/api/departments');
      const data = await response.json();
      if (data.success) {
        setDepartments(['All Departments', ...data.departments.map(dept => dept.name)]);
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  const fetchStudentReport = async () => {
    try {
      setLoading(true);
      const params = {
        course: filters.course,
        yearLevel: filters.yearLevel,
        search: searchTerm
      };
      const response = await reportAPI.getStudentReport(params);
      if (response.data.success) {
        setStudentData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching student report:', error);
      alert('Failed to load student report data');
    } finally {
      setLoading(false);
    }
  };

  const fetchFacultyReport = async () => {
    try {
      setLoading(true);
      const params = {
        department: filters.department,
        facultyRank: filters.facultyRank,
        search: searchTerm
      };
      const response = await reportAPI.getFacultyReport(params);
      if (response.data.success) {
        setFacultyData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching faculty report:', error);
      alert('Failed to load faculty report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportStudents = async () => {
    try {
      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // Summary Sheet
      const summaryData = [
        ['Student Report'],
        ['Generated:', new Date().toLocaleDateString()],
        ['Course:', filters.course],
        ['Year Level:', filters.yearLevel],
        [],
        ['Course', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Total']
      ];
      
      // Add summary rows
      studentData.summary.forEach(row => {
        summaryData.push([
          row.course,
          row.year1,
          row.year2,
          row.year3,
          row.year4,
          row.total
        ]);
      });
      
      // Add grand total
      if (studentData.grandTotal) {
        summaryData.push([
          studentData.grandTotal.course,
          studentData.grandTotal.year1,
          studentData.grandTotal.year2,
          studentData.grandTotal.year3,
          studentData.grandTotal.year4,
          studentData.grandTotal.total
        ]);
      }
      
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      
      // Set column widths
      summarySheet['!cols'] = [
        { wch: 30 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }
      ];
      
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
      
      // Student Records Sheet
      const recordsData = [
        ['Student ID', 'Name', 'Course', 'Year Level', 'Email', 'Contact']
      ];
      
      studentData.records.forEach(student => {
        recordsData.push([
          student.student_id,
          student.name,
          student.course,
          student.year_level,
          student.email,
          student.contact
        ]);
      });
      
      const recordsSheet = XLSX.utils.aoa_to_sheet(recordsData);
      
      // Set column widths for records
      recordsSheet['!cols'] = [
        { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 12 }, { wch: 30 }, { wch: 15 }
      ];
      
      XLSX.utils.book_append_sheet(wb, recordsSheet, 'Student Records');
      
      // Save the file
      XLSX.writeFile(wb, `student_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error exporting student report:', error);
      alert('Failed to export student report');
    }
  };

  const handleExportFaculty = async () => {
    try {
      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // Summary Sheet
      const summaryData = [
        ['Faculty Report'],
        ['Generated:', new Date().toLocaleDateString()],
        ['Department:', filters.department],
        ['Faculty Rank:', filters.facultyRank],
        [],
        ['Department', 'Full-Time', 'Part-Time', 'Total']
      ];
      
      // Add summary rows
      facultyData.summary.forEach(row => {
        summaryData.push([
          row.department,
          row.fullTime,
          row.partTime,
          row.total
        ]);
      });
      
      // Add grand total
      if (facultyData.grandTotal) {
        summaryData.push([
          facultyData.grandTotal.department,
          facultyData.grandTotal.fullTime,
          facultyData.grandTotal.partTime,
          facultyData.grandTotal.total
        ]);
      }
      
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      
      // Set column widths
      summarySheet['!cols'] = [
        { wch: 30 }, { wch: 12 }, { wch: 12 }, { wch: 10 }
      ];
      
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
      
      // Faculty Records Sheet
      const recordsData = [
        ['Faculty ID', 'Name', 'Department', 'Position', 'Employment Type', 'Email', 'Contact']
      ];
      
      facultyData.records.forEach(faculty => {
        recordsData.push([
          faculty.faculty_id,
          faculty.name,
          faculty.department,
          faculty.position,
          faculty.employment_type,
          faculty.email,
          faculty.contact
        ]);
      });
      
      const recordsSheet = XLSX.utils.aoa_to_sheet(recordsData);
      
      // Set column widths for records
      recordsSheet['!cols'] = [
        { wch: 15 }, { wch: 25 }, { wch: 20 }, { wch: 20 }, { wch: 18 }, { wch: 30 }, { wch: 15 }
      ];
      
      XLSX.utils.book_append_sheet(wb, recordsSheet, 'Faculty Records');
      
      // Save the file
      XLSX.writeFile(wb, `faculty_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error exporting faculty report:', error);
      alert('Failed to export faculty report');
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  return (
    <div className="report-page">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="user-profile" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
          <div className="profile-pic">
            <img src="/images/default-avatar.png" alt="User" onError={(e) => e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="16">JH</text></svg>'} />
          </div>
          <div className="user-info">
            <div className="user-name">John Helery</div>
            <div className="user-role">@admin</div>
          </div>
        </div>

        <nav className="nav-menu">
          <button className="menu-item" onClick={() => navigate('/dashboard')}>
            <span className="menu-icon">🏠</span>
            Dashboard
          </button>
          <button className="menu-item" onClick={() => navigate('/students')}>
            <span className="menu-icon">🎓</span>
            Students
          </button>
          <button className="menu-item" onClick={() => navigate('/faculty')}>
            <span className="menu-icon">👥</span>
            Faculty
          </button>
          <button className="menu-item" onClick={() => navigate('/archive')}>
            <span className="menu-icon">📦</span>
            Archive
          </button>
          <button className="menu-item active">
            <span className="menu-icon">📊</span>
            Report
          </button>
          <button className="menu-item" onClick={() => navigate('/settings')}>
            <span className="menu-icon">⚙️</span>
            Settings
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="page-title">
            <span className="report-icon">📊</span>
            Reports
          </div>
          <div className="topbar-search">
            <input type="text" placeholder="Search" />
          </div>
        </div>

        {/* Hero Section */}
        <div className="report-hero">
          <h1>Reports & Analytics</h1>
          <p>Generate comprehensive reports filtered by course for students and by department for faculty</p>
        </div>

        {/* Report Tabs */}
        <div className="report-tabs">
          <button 
            className={`tab-btn ${activeTab === 'student' ? 'active' : ''}`}
            onClick={() => setActiveTab('student')}
          >
            Student Report
          </button>
          <button 
            className={`tab-btn ${activeTab === 'faculty' ? 'active' : ''}`}
            onClick={() => setActiveTab('faculty')}
          >
            Faculty Report
          </button>
        </div>

        {/* Filters Section */}
        <div className="report-filters">
          {activeTab === 'student' ? (
            <>
              <div className="filter-group">
                <label>Course</label>
                <select 
                  value={filters.course} 
                  onChange={(e) => handleFilterChange('course', e.target.value)}
                >
                  {courses.map((course, index) => (
                    <option key={index} value={course}>{course}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Year Level</label>
                <select 
                  value={filters.yearLevel} 
                  onChange={(e) => handleFilterChange('yearLevel', e.target.value)}
                >
                  {yearLevels.map((year, index) => (
                    <option key={index} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Search</label>
                <input 
                  type="text" 
                  placeholder="Search by name or student number..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div className="filter-group">
                <label>Department</label>
                <select 
                  value={filters.department} 
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                >
                  {departments.map((dept, index) => (
                    <option key={index} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Faculty Rank</label>
                <select 
                  value={filters.facultyRank} 
                  onChange={(e) => handleFilterChange('facultyRank', e.target.value)}
                >
                  {facultyRanks.map((rank, index) => (
                    <option key={index} value={rank}>{rank}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Search</label>
                <input 
                  type="text" 
                  placeholder="Search by name or faculty number..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        {loading && (
          <div style={{textAlign: 'center', padding: '2rem', color: '#666'}}>
            Loading report data...
          </div>
        )}

        {/* Student Report Content */}
        {activeTab === 'student' && !loading && (
          <>
            {/* Student Report Details Table */}
            <div className="report-section">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
                <h3 style={{margin: 0}}>Student Report Details</h3>
                <button 
                  className="btn-export" 
                  onClick={handleExportStudents}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  📥 Export to Excel
                </button>
              </div>
              <div className="report-table-container">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Year 1</th>
                      <th>Year 2</th>
                      <th>Year 3</th>
                      <th>Year 4</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.summary.map((row, index) => (
                      <tr key={index}>
                        <td>{row.course}</td>
                        <td>{row.year1}</td>
                        <td>{row.year2}</td>
                        <td>{row.year3}</td>
                        <td>{row.year4}</td>
                        <td>{row.total}</td>
                      </tr>
                    ))}
                    {studentData.grandTotal && (
                      <tr className="total-row">
                        <td><strong>{studentData.grandTotal.course}</strong></td>
                        <td><strong>{studentData.grandTotal.year1}</strong></td>
                        <td><strong>{studentData.grandTotal.year2}</strong></td>
                        <td><strong>{studentData.grandTotal.year3}</strong></td>
                        <td><strong>{studentData.grandTotal.year4}</strong></td>
                        <td><strong>{studentData.grandTotal.total}</strong></td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Student Records Table */}
            <div className="report-section">
              <h3>Student Records</h3>
              <p className="records-info">Showing {studentData.recordCount} records</p>
              <div className="report-table-container">
                <table className="report-table records-table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Course</th>
                      <th>Year Level</th>
                      <th>Email</th>
                      <th>Contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.records.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{textAlign: 'center', padding: '40px', color: '#999'}}>
                          No records to display.
                        </td>
                      </tr>
                    ) : (
                      studentData.records.map((student, index) => (
                        <tr key={index}>
                          <td>{student.student_id}</td>
                          <td>{student.name}</td>
                          <td>{student.course}</td>
                          <td>{student.year_level}</td>
                          <td>{student.email}</td>
                          <td>{student.contact}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Faculty Report Content */}
        {activeTab === 'faculty' && !loading && (
          <>
            {/* Faculty Report Details Table */}
            <div className="report-section">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
                <h3 style={{margin: 0}}>Faculty Report Details</h3>
                <button 
                  className="btn-export" 
                  onClick={handleExportFaculty}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  📥 Export to Excel
                </button>
              </div>
              <div className="report-table-container">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Full-Time</th>
                      <th>Part-Time</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {facultyData.summary.map((row, index) => (
                      <tr key={index}>
                        <td>{row.department}</td>
                        <td>{row.fullTime}</td>
                        <td>{row.partTime}</td>
                        <td>{row.total}</td>
                      </tr>
                    ))}
                    {facultyData.grandTotal && (
                      <tr className="total-row">
                        <td><strong>{facultyData.grandTotal.department}</strong></td>
                        <td><strong>{facultyData.grandTotal.fullTime}</strong></td>
                        <td><strong>{facultyData.grandTotal.partTime}</strong></td>
                        <td><strong>{facultyData.grandTotal.total}</strong></td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Faculty Records Table */}
            <div className="report-section">
              <h3>Faculty Records</h3>
              <p className="records-info">Showing {facultyData.recordCount} records</p>
              <div className="report-table-container">
                <table className="report-table records-table">
                  <thead>
                    <tr>
                      <th>Faculty ID</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Position</th>
                      <th>Employment Type</th>
                      <th>Email</th>
                      <th>Contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {facultyData.records.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{textAlign: 'center', padding: '40px', color: '#999'}}>
                          No records to display.
                        </td>
                      </tr>
                    ) : (
                      facultyData.records.map((faculty, index) => (
                        <tr key={index}>
                          <td>{faculty.faculty_id}</td>
                          <td>{faculty.name}</td>
                          <td>{faculty.department}</td>
                          <td>{faculty.position}</td>
                          <td>{faculty.employment_type}</td>
                          <td>{faculty.email}</td>
                          <td>{faculty.contact}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
