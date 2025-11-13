import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Settings() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // States for data
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);

  // Form data states
  const [courseForm, setCourseForm] = useState({
    name: '',
    code: '',
    duration: '',
    credits: ''
  });

  const [departmentForm, setDepartmentForm] = useState({
    name: '',
    code: '',
    head_name: '',
    description: ''
  });

  const [academicYearForm, setAcademicYearForm] = useState({
    year: '',
    start_date: '',
    end_date: ''
  });

  // Editing state
  const [editingId, setEditingId] = useState(null);

  // Fetch courses on mount and when activeSection changes
  useEffect(() => {
    if (activeSection === 'courses') {
      fetchCourses();
    }
  }, [activeSection]);

  // Fetch departments on mount and when activeSection changes
  useEffect(() => {
    if (activeSection === 'departments') {
      fetchDepartments();
    }
  }, [activeSection]);

  // Fetch academic years on mount and when activeSection changes
  useEffect(() => {
    if (activeSection === 'academic-years') {
      fetchAcademicYears();
    }
  }, [activeSection]);

  // Fetch courses from backend
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/courses');
      if (response.data.success) {
        setCourses(response.data.courses);
      }
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments from backend
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/departments');
      if (response.data.success) {
        setDepartments(response.data.departments);
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  // Fetch academic years from backend
  const fetchAcademicYears = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/academic-years');
      if (response.data.success) {
        setAcademicYears(response.data.academicYears);
      }
    } catch (err) {
      console.error('Error fetching academic years:', err);
      setError('Failed to load academic years');
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (section) => {
    setActiveSection(section);
    setError('');
  };

  const handleAddClick = (type) => {
    setModalType(type);
    setEditingId(null);
    // Reset forms
    if (type === 'course') {
      setCourseForm({ name: '', code: '', duration: '', credits: '' });
    } else if (type === 'department') {
      setDepartmentForm({ name: '', code: '', head_name: '', description: '' });
    } else if (type === 'academic-year') {
      setAcademicYearForm({ year: '', start_date: '', end_date: '' });
    }
    setShowAddModal(true);
  };

  const handleEditClick = (type, item) => {
    setModalType(type);
    setEditingId(item.id);
    
    if (type === 'course') {
      setCourseForm({
        name: item.name,
        code: item.code,
        duration: item.duration || '',
        credits: item.credits || ''
      });
    } else if (type === 'department') {
      setDepartmentForm({
        name: item.name,
        code: item.code,
        head_name: item.head || '',
        description: item.description || ''
      });
    } else if (type === 'academic-year') {
      setAcademicYearForm({
        year: item.year,
        start_date: item.start_date,
        end_date: item.end_date
      });
    }
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setModalType('');
    setEditingId(null);
    setError('');
  };

  const handleSubmitCourse = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (editingId) {
        // Update existing course
        const response = await axios.put(`/api/courses/${editingId}`, courseForm);
        if (response.data.success) {
          await fetchCourses();
          handleCloseModal();
        }
      } else {
        // Create new course
        const response = await axios.post('/api/courses', courseForm);
        if (response.data.success) {
          await fetchCourses();
          handleCloseModal();
        }
      }
    } catch (err) {
      console.error('Error saving course:', err);
      setError(err.response?.data?.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitDepartment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (editingId) {
        // Update existing department
        const response = await axios.put(`/api/departments/${editingId}`, departmentForm);
        if (response.data.success) {
          await fetchDepartments();
          handleCloseModal();
        }
      } else {
        // Create new department
        const response = await axios.post('/api/departments', departmentForm);
        if (response.data.success) {
          await fetchDepartments();
          handleCloseModal();
        }
      }
    } catch (err) {
      console.error('Error saving department:', err);
      setError(err.response?.data?.message || 'Failed to save department');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (id, courseName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete "${courseName}"?\n\n` +
      `⚠️ This action CANNOT be undone!\n\n` +
      `Click OK to delete or Cancel to keep it.`
    );
    
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const response = await axios.delete(`/api/courses/${id}`);
      if (response.data.success) {
        alert('Course deleted successfully!');
        await fetchCourses();
      }
    } catch (err) {
      console.error('Error deleting course:', err);
      alert(err.response?.data?.message || 'Failed to delete course');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDepartment = async (id, deptName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete "${deptName}"?\n\n` +
      `⚠️ This action CANNOT be undone!\n\n` +
      `Click OK to delete or Cancel to keep it.`
    );
    
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const response = await axios.delete(`/api/departments/${id}`);
      if (response.data.success) {
        alert('Department deleted successfully!');
        await fetchDepartments();
      }
    } catch (err) {
      console.error('Error deleting department:', err);
      alert(err.response?.data?.message || 'Failed to delete department');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAcademicYear = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (editingId) {
        // Update existing academic year
        const response = await axios.put(`/api/academic-years/${editingId}`, academicYearForm);
        if (response.data.success) {
          await fetchAcademicYears();
          handleCloseModal();
          alert('Academic year updated successfully!');
        }
      } else {
        // Create new academic year
        const response = await axios.post('/api/academic-years', academicYearForm);
        if (response.data.success) {
          await fetchAcademicYears();
          handleCloseModal();
          alert('Academic year added successfully!');
        }
      }
    } catch (err) {
      console.error('Error saving academic year:', err);
      console.error('Error response:', err.response);
      if (err.response?.data?.errors) {
        const errors = err.response.data.errors;
        const errorMessages = Object.values(errors).flat().join(', ');
        setError(errorMessages);
      } else {
        setError(err.response?.data?.message || 'Failed to save academic year');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAcademicYear = async (id, year) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete "${year}"?\n\n` +
      `⚠️ This action CANNOT be undone!\n\n` +
      `Click OK to delete or Cancel to keep it.`
    );
    
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const response = await axios.delete(`/api/academic-years/${id}`);
      if (response.data.success) {
        alert('Academic Year deleted successfully!');
        await fetchAcademicYears();
      }
    } catch (err) {
      console.error('Error deleting academic year:', err);
      alert(err.response?.data?.message || 'Failed to delete academic year');
    } finally {
      setLoading(false);
    }
  };

  const renderCourseManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <div className="section-title">
          <span className="section-icon">📚</span>
          <div>
            <h2>Course Management</h2>
            <p>Add, edit, and delete academic courses</p>
          </div>
        </div>
        <button className="btn-add" onClick={() => handleAddClick('course')}>
          <span>+</span> Add Course
        </button>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>}
      {error && <div style={{ color: 'red', padding: '10px', textAlign: 'center' }}>{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Course Name</th>
              <th>Code</th>
              <th>Duration</th>
              <th>Credits</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  No courses available. Click "Add Course" to create one.
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course.id}>
                  <td>{course.name}</td>
                  <td><span className="badge">{course.code}</span></td>
                  <td>{course.duration || 'N/A'}</td>
                  <td>{course.credits || 0}</td>
                  <td>
                    <button className="btn-action btn-edit" onClick={() => handleEditClick('course', course)}>📝 Edit</button>
                    <button className="btn-action btn-delete" onClick={() => handleDeleteCourse(course.id, course.name)}>�️ Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderDepartmentManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <div className="section-title">
          <span className="section-icon">🏢</span>
          <div>
            <h2>Department Management</h2>
            <p>Manage academic departments and their details</p>
          </div>
        </div>
        <button className="btn-add" onClick={() => handleAddClick('department')}>
          <span>+</span> Add Department
        </button>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>}
      {error && <div style={{ color: 'red', padding: '10px', textAlign: 'center' }}>{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Department Name</th>
              <th>Code</th>
              <th>Department Head</th>
              <th>Faculty Count</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  No departments available. Click "Add Department" to create one.
                </td>
              </tr>
            ) : (
              departments.map((dept) => (
                <tr key={dept.id}>
                  <td>{dept.name}</td>
                  <td><span className="badge">{dept.code}</span></td>
                  <td>{dept.head}</td>
                  <td>{dept.facultyCount} members</td>
                  <td>
                    <button className="btn-action btn-edit" onClick={() => handleEditClick('department', dept)}>📝 Edit</button>
                    <button className="btn-action btn-delete" onClick={() => handleDeleteDepartment(dept.id, dept.name)}>�️ Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAcademicYearManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <div className="section-title">
          <span className="section-icon">📅</span>
          <div>
            <h2>Academic Year Management</h2>
            <p>Configure academic year periods and schedules</p>
          </div>
        </div>
        <button className="btn-add" onClick={() => handleAddClick('academic-year')}>
          <span>+</span> Add Academic Year
        </button>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '20px' }}>Loading...</div>}
      {error && <div style={{ color: 'red', padding: '10px', textAlign: 'center' }}>{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Academic Year</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {academicYears.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                  No academic years available. Click "Add Academic Year" to create one.
                </td>
              </tr>
            ) : (
              academicYears.map((ay) => (
                <tr key={ay.id}>
                  <td><strong>{ay.year}</strong></td>
                  <td>{new Date(ay.start_date).toLocaleDateString()}</td>
                  <td>{new Date(ay.end_date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${ay.is_current ? 'badge-success' : 'badge-default'}`}>
                      {ay.is_current ? '✓ Current' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button className="btn-action btn-edit" onClick={() => handleEditClick('academic-year', ay)}>📝 Edit</button>
                    <button className="btn-action btn-delete" onClick={() => handleDeleteAcademicYear(ay.id, ay.year)}>🗑️ Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAddModal = () => {
    if (!showAddModal) return null;

    let modalContent = null;
    let modalTitle = '';
    let handleSubmit = null;

    switch (modalType) {
      case 'course':
        modalTitle = editingId ? 'Edit Course' : 'Add New Course';
        handleSubmit = handleSubmitCourse;
        modalContent = (
          <>
            {error && <div style={{ color: 'red', marginBottom: '10px', padding: '10px', backgroundColor: '#fee', borderRadius: '5px' }}>{error}</div>}
            <div className="form-group">
              <label>Course Name *</label>
              <input 
                type="text" 
                placeholder="Enter course name" 
                value={courseForm.name}
                onChange={(e) => setCourseForm({...courseForm, name: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Course Code *</label>
                <input 
                  type="text" 
                  placeholder="Enter course code" 
                  value={courseForm.code}
                  onChange={(e) => setCourseForm({...courseForm, code: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Duration</label>
                <input 
                  type="text" 
                  placeholder="e.g., 4 years" 
                  value={courseForm.duration}
                  onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Total Credits</label>
              <input 
                type="number" 
                placeholder="Enter credits" 
                value={courseForm.credits}
                onChange={(e) => setCourseForm({...courseForm, credits: e.target.value})}
              />
            </div>
          </>
        );
        break;
      case 'department':
        modalTitle = editingId ? 'Edit Department' : 'Add New Department';
        handleSubmit = handleSubmitDepartment;
        modalContent = (
          <>
            {error && <div style={{ color: 'red', marginBottom: '10px', padding: '10px', backgroundColor: '#fee', borderRadius: '5px' }}>{error}</div>}
            <div className="form-group">
              <label>Department Name *</label>
              <input 
                type="text" 
                placeholder="Enter department name" 
                value={departmentForm.name}
                onChange={(e) => setDepartmentForm({...departmentForm, name: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Department Code *</label>
              <input 
                type="text" 
                placeholder="Enter department code" 
                value={departmentForm.code}
                onChange={(e) => setDepartmentForm({...departmentForm, code: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Department Head</label>
              <input 
                type="text" 
                placeholder="Enter department head name" 
                value={departmentForm.head_name}
                onChange={(e) => setDepartmentForm({...departmentForm, head_name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea 
                placeholder="Enter department description" 
                rows="3"
                value={departmentForm.description}
                onChange={(e) => setDepartmentForm({...departmentForm, description: e.target.value})}
              ></textarea>
            </div>
          </>
        );
        break;
      case 'academic-year':
        modalTitle = editingId ? 'Edit Academic Year' : 'Add New Academic Year';
        handleSubmit = handleSubmitAcademicYear;
        modalContent = (
          <>
            {error && <div style={{ color: 'red', marginBottom: '10px', padding: '10px', backgroundColor: '#fee', borderRadius: '5px' }}>{error}</div>}
            <div className="form-group">
              <label>Academic Year *</label>
              <input 
                type="text" 
                placeholder="e.g., 2024-2025" 
                value={academicYearForm.year}
                onChange={(e) => setAcademicYearForm({...academicYearForm, year: e.target.value})}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Start Date *</label>
                <input 
                  type="date" 
                  value={academicYearForm.start_date}
                  onChange={(e) => setAcademicYearForm({...academicYearForm, start_date: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date *</label>
                <input 
                  type="date" 
                  value={academicYearForm.end_date}
                  onChange={(e) => setAcademicYearForm({...academicYearForm, end_date: e.target.value})}
                  required
                />
              </div>
            </div>
          </>
        );
        break;
    }

    return (
      <div className="modal-overlay" onClick={handleCloseModal}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <h3>{modalTitle}</h3>
          <form onSubmit={handleSubmit}>
            {modalContent}
            <div className="modal-actions">
              <button type="button" className="btn-cancel" onClick={handleCloseModal} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn-save" disabled={loading}>
                {loading ? 'Saving...' : `💾 ${editingId ? 'Update' : 'Save'} ${modalType === 'course' ? 'Course' : modalType === 'department' ? 'Department' : 'Academic Year'}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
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
          <button className="menu-item" onClick={() => navigate('/report')}>
            <span className="menu-icon">📊</span>
            Report
          </button>
          <button className="menu-item active">
            <span className="menu-icon">⚙️</span>
            Settings
          </button>
        </nav>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <h3>
              <span className="page-icon">⚙️</span>
              Settings
            </h3>
          </div>
          <input type="text" placeholder="Search" />
        </header>

        <div className="settings-main">
          {/* Hero Section */}
          <div className="settings-hero">
            <h2>System Settings</h2>
            <p>Manage courses, departments, and academic years</p>
          </div>

          {/* Info Cards */}
          <div className="info-cards">
            <div 
              className={`info-card ${activeSection === 'courses' ? 'active' : ''}`}
              onClick={() => handleCardClick('courses')}
            >
              <div className="card-icon">🎓</div>
              <h3>Course Information</h3>
            </div>
            <div 
              className={`info-card ${activeSection === 'departments' ? 'active' : ''}`}
              onClick={() => handleCardClick('departments')}
            >
              <div className="card-icon">🏢</div>
              <h3>Department Information</h3>
            </div>
            <div 
              className={`info-card ${activeSection === 'academic-years' ? 'active' : ''}`}
              onClick={() => handleCardClick('academic-years')}
            >
              <div className="card-icon">📅</div>
              <h3>Academic Year Information</h3>
            </div>
          </div>

          {/* Management Section */}
          {activeSection === 'courses' && renderCourseManagement()}
          {activeSection === 'departments' && renderDepartmentManagement()}
          {activeSection === 'academic-years' && renderAcademicYearManagement()}

          {/* Default message when no section is selected */}
          {!activeSection && (
            <div className="no-selection">
              <div className="no-selection-icon">⬆️</div>
              <h3>Select a section to manage</h3>
              <p>Click on any card above to view and manage the respective settings</p>
            </div>
          )}
        </div>
      </main>

      {renderAddModal()}
    </div>
  );
}
