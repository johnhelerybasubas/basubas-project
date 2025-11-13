import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../services/api';

export default function Students() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    sex: '',
    studentId: '',
    course: '',
    department: '',
    yearLevel: '',
    academicYear: '',
    email: '',
    phone: '',
    address: '',
    profilePicture: null
  });

  // Dynamic courses and departments from backend
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  const yearLevels = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  const sexOptions = ['Male', 'Female'];

  // Sample students data (this will be replaced with actual data later)
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch courses from backend
  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses');
      const data = await response.json();
      if (data.success) {
        setCourses(data.courses.map(course => course.name));
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
    }
  };

  // Fetch departments from backend
  const fetchDepartments = async () => {
    try {
      const response = await fetch('/api/departments');
      const data = await response.json();
      if (data.success) {
        setDepartments(data.departments.map(dept => dept.name));
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  // Fetch academic years from backend
  const fetchAcademicYears = async () => {
    try {
      const response = await fetch('/api/academic-years');
      const data = await response.json();
      if (data.success) {
        setAcademicYears(data.academicYears.map(ay => ay.year));
      }
    } catch (err) {
      console.error('Error fetching academic years:', err);
    }
  };

  // Fetch students on component mount
  useEffect(() => {
    fetchStudents();
    fetchCourses();
    fetchDepartments();
    fetchAcademicYears();
  }, []);

  // Fetch students from API
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        search: searchTerm,
        course: selectedCourse,
        department: selectedDepartment
      };
      const response = await studentAPI.getAll(params);
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to load students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStudents();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedCourse, selectedDepartment]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({
      ...prev,
      profilePicture: e.target.files[0]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      const response = await studentAPI.create(formData);
      
      if (response.data.success) {
        alert('Student added successfully!');
        setShowAddForm(false);
        // Reset form
        setFormData({
          firstName: '',
          middleName: '',
          lastName: '',
          dateOfBirth: '',
          sex: '',
          studentId: '',
          course: '',
          department: '',
          yearLevel: '',
          academicYear: '',
          email: '',
          phone: '',
          address: '',
          profilePicture: null
        });
        // Refresh the student list
        fetchStudents();
      }
    } catch (err) {
      console.error('Error adding student:', err);
      if (err.response && err.response.data && err.response.data.errors) {
        const errors = err.response.data.errors;
        const errorMessages = Object.values(errors).flat().join('\n');
        alert('Validation errors:\n' + errorMessages);
      } else {
        alert('Failed to add student. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setError(null);
    setFormData({
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: '',
      sex: '',
      studentId: '',
      course: '',
      department: '',
      yearLevel: '',
      academicYear: '',
      email: '',
      phone: '',
      address: '',
      profilePicture: null
    });
  };

  const handleArchive = async (id) => {
    if (confirm('Are you sure you want to archive this student?')) {
      try {
        setLoading(true);
        const response = await studentAPI.archive(id);
        if (response.data.success) {
          alert('Student archived successfully!');
          fetchStudents();
        }
      } catch (err) {
        console.error('Error archiving student:', err);
        alert('Failed to archive student. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEdit = (student) => {
    // Pre-fill form with student data
    setFormData({
      firstName: student.first_name,
      middleName: student.middle_name || '',
      lastName: student.last_name,
      dateOfBirth: student.date_of_birth,
      sex: student.sex,
      studentId: student.student_id,
      course: student.course,
      department: student.department,
      yearLevel: student.year_level,
      academicYear: student.academic_year || '',
      email: student.email,
      phone: student.phone,
      address: student.address,
      profilePicture: null
    });
    setEditingStudentId(student.id);
    setShowEditForm(true);
    setShowAddForm(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      const response = await studentAPI.update(editingStudentId, formData);
      
      if (response.data.success) {
        alert('Student updated successfully!');
        setShowEditForm(false);
        setEditingStudentId(null);
        // Reset form
        setFormData({
          firstName: '',
          middleName: '',
          lastName: '',
          dateOfBirth: '',
          sex: '',
          studentId: '',
          course: '',
          department: '',
          yearLevel: '',
          academicYear: '',
          email: '',
          phone: '',
          address: '',
          profilePicture: null
        });
        // Refresh the student list
        fetchStudents();
      }
    } catch (err) {
      console.error('Error updating student:', err);
      if (err.response && err.response.data && err.response.data.errors) {
        const errors = err.response.data.errors;
        const errorMessages = Object.values(errors).flat().join('\n');
        alert('Validation errors:\n' + errorMessages);
      } else {
        alert('Failed to update student. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setShowEditForm(false);
    setEditingStudentId(null);
    setError(null);
    setFormData({
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: '',
      sex: '',
      studentId: '',
      course: '',
      department: '',
      yearLevel: '',
      academicYear: '',
      email: '',
      phone: '',
      address: '',
      profilePicture: null
    });
  };

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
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
          <button className="menu-item active">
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
          <button className="menu-item" onClick={() => navigate('/report')}>
            <span className="menu-icon">📊</span>
            Report
          </button>
          <button className="menu-item" onClick={() => navigate('/settings')}>
            <span className="menu-icon">⚙️</span>
            Settings
          </button>
        </nav>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <h3>
              <span className="page-icon">🎓</span>
              Students
            </h3>
          </div>
             <input type="text" placeholder="Search" />
        </header>

        <section className="student-hero">
          <h2>Student Management</h2>
          <p>Manage student records and academic information</p>
        </section>

        {/* Add New Student Form */}
        {!showAddForm && !showEditForm && (
          <div className="add-student-trigger">
            <button className="btn-add-student" onClick={() => setShowAddForm(true)} disabled={loading}>
              + Add New Student
            </button>
          </div>
        )}

        {error && (
          <div className="error-message" style={{
            backgroundColor: '#fee',
            color: '#c33',
            padding: '1rem',
            borderRadius: '8px',
            margin: '1rem 0'
          }}>
            {error}
          </div>
        )}

        {showAddForm && (
          <section className="add-student-section">
            <h3>Add New Student</h3>
            <p className="section-description">Fill in the details to add a new student to the system.</p>

            <form onSubmit={handleSubmit} className="student-form">
              {/* Profile Picture */}
              <div className="form-section">
                <h4>Profile Picture</h4>
                <div className="profile-upload">
                  <input
                    type="file"
                    id="profilePicture"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  <label htmlFor="profilePicture" className="upload-btn">
                    Upload Picture
                  </label>
                </div>
              </div>

              {/* Personal Info */}
              <div className="form-section">
                <h4>Personal Info</h4>
                <div className="form-grid">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="text"
                    name="middleName"
                    placeholder="Middle Name"
                    value={formData.middleName}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="date"
                    name="dateOfBirth"
                    placeholder="Date of Birth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    required
                  />
                  <select
                    name="sex"
                    value={formData.sex}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Sex</option>
                    {sexOptions.map(sex => (
                      <option key={sex} value={sex}>{sex}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Academic Info */}
              <div className="form-section">
                <h4>Academic Info</h4>
                <div className="form-grid">
                  <input
                    type="text"
                    name="studentId"
                    placeholder="Student ID"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                  />
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Course</option>
                    {courses.map(course => (
                      <option key={course} value={course}>{course}</option>
                    ))}
                  </select>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  <select
                    name="yearLevel"
                    value={formData.yearLevel}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Year Level</option>
                    {yearLevels.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                  <select
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Academic Year</option>
                    {academicYears.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contact Info */}
              <div className="form-section">
                <h4>Contact Info</h4>
                <div className="form-grid">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="span-2"
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="text"
                    name="address"
                    placeholder="Address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="span-3"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={handleCancel} disabled={loading}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Student'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Edit Student Form */}
        {showEditForm && (
          <section className="add-student-section">
            <h3>Edit Student</h3>
            <p className="section-description">Update the student information below.</p>

            <form onSubmit={handleUpdate} className="student-form">
              {/* Profile Picture */}
              <div className="form-section">
                <h4>Profile Picture</h4>
                <div className="profile-upload">
                  <input
                    type="file"
                    id="profilePicture"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  <label htmlFor="profilePicture" className="upload-btn">
                    Upload New Picture
                  </label>
                </div>
              </div>

              {/* Personal Info */}
              <div className="form-section">
                <h4>Personal Info</h4>
                <div className="form-grid">
                  <input
                    type="text"
                    name="firstName"
                    placeholder="First Name"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="text"
                    name="middleName"
                    placeholder="Middle Name"
                    value={formData.middleName}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="lastName"
                    placeholder="Last Name"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="date"
                    name="dateOfBirth"
                    placeholder="Date of Birth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    required
                  />
                  <select
                    name="sex"
                    value={formData.sex}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Sex</option>
                    {sexOptions.map(sex => (
                      <option key={sex} value={sex}>{sex}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Academic Info */}
              <div className="form-section">
                <h4>Academic Info</h4>
                <div className="form-grid">
                  <input
                    type="text"
                    name="studentId"
                    placeholder="Student ID"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                  />
                  <select
                    name="course"
                    value={formData.course}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Course</option>
                    {courses.map(course => (
                      <option key={course} value={course}>{course}</option>
                    ))}
                  </select>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  <select
                    name="yearLevel"
                    value={formData.yearLevel}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Year Level</option>
                    {yearLevels.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                  <select
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Academic Year</option>
                    {academicYears.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contact Info */}
              <div className="form-section">
                <h4>Contact Info</h4>
                <div className="form-grid">
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="span-2"
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                  <input
                    type="text"
                    name="address"
                    placeholder="Address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="span-3"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={handleCancelEdit} disabled={loading}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Student'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* List of Students */}
        <section className="students-list-section">
          <h3>List of Students</h3>

          <div className="filters">
            <input
              type="text"
              placeholder="🔍 Search"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="filter-select"
            >
              <option>All Courses</option>
              {courses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="filter-select"
            >
              <option>All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {students.length === 0 ? (
            <div className="no-students">
              <p>{loading ? 'Loading students...' : 'No students found. Add a new student to get started.'}</p>
            </div>
          ) : (
            <div className="students-grid">
              {students.map((student) => (
                <div key={student.id} className="student-card">
                  <div className="student-info">
                    <h4>{student.first_name} {student.middle_name} {student.last_name}</h4>
                    <p><strong>Student ID:</strong> {student.student_id}</p>
                    <p><strong>Date of Birth:</strong> {new Date(student.date_of_birth).toLocaleDateString()}</p>
                    <p><strong>Sex:</strong> {student.sex}</p>
                    <p><strong>Course:</strong> {student.course}</p>
                    <p><strong>Department:</strong> {student.department}</p>
                    <p><strong>Year Level:</strong> {student.year_level}</p>
                    <p><strong>Email:</strong> {student.email}</p>
                    <p><strong>Phone:</strong> {student.phone}</p>
                    <p><strong>Address:</strong> {student.address}</p>
                  </div>
                  <div className="student-actions">
                    <button className="btn-edit" onClick={() => handleEdit(student)} disabled={loading}>
                      ✏️ Edit
                    </button>
                    <button className="btn-archive" onClick={() => handleArchive(student.id)} disabled={loading}>
                      📁 Archive
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
