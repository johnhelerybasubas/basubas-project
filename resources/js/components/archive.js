import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { archiveAPI } from '../services/api';

export default function Archive() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [archivedRecords, setArchivedRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    students: 0,
    faculty: 0
  });

  // Dynamic courses and departments from backend
  const [courses, setCourses] = useState(['All Courses']);
  const [departments, setDepartments] = useState(['All Departments']);

  useEffect(() => {
    fetchArchivedRecords();
    fetchCourses();
    fetchDepartments();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchArchivedRecords();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, selectedCourse, selectedDepartment]);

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

  const fetchArchivedRecords = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchQuery,
        course: selectedCourse !== 'All Courses' ? selectedCourse : '',
        department: selectedDepartment !== 'All Departments' ? selectedDepartment : ''
      };

      const response = await archiveAPI.getAll(params);
      
      if (response.data.success) {
        setArchivedRecords(response.data.data);
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching archived records:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (type, id, name) => {
    if (window.confirm(`Are you sure you want to restore ${name}?`)) {
      try {
        setLoading(true);
        const response = await archiveAPI.restore(type, id);
        
        if (response.data.success) {
          alert(response.data.message);
          fetchArchivedRecords(); // Refresh the list
        }
      } catch (error) {
        console.error('Error restoring record:', error);
        alert('Failed to restore record. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDelete = async (type, id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete ${name}? This action cannot be undone!`)) {
      try {
        setLoading(true);
        const response = await archiveAPI.delete(type, id);
        
        if (response.data.success) {
          alert(response.data.message);
          fetchArchivedRecords(); // Refresh the list
        }
      } catch (error) {
        console.error('Error deleting record:', error);
        alert('Failed to delete record. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="archive-page">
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
          <button className="menu-item active">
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
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="page-title">
            <span className="archive-icon">📦</span>
            Archive
          </div>
          <div className="topbar-search">
            <input 
              type="text" 
              placeholder="Search" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Hero Section */}
        <div className="archive-hero">
          <h1>Archive Management</h1>
          <p>Manage archived student and faculty records</p>
        </div>

        {/* Stats Cards */}
        <div className="archive-stats">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <div className="stat-label">Total Archived</div>
              <div className="stat-value">{loading ? '...' : stats.total}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-content">
              <div className="stat-label">Archived Students</div>
              <div className="stat-value">{loading ? '...' : stats.students}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-label">Archived Faculty</div>
              <div className="stat-value">{loading ? '...' : stats.faculty}</div>
            </div>
          </div>
        </div>

        {/* Archive List Section */}
        <div className="archive-list-section">
          <div className="archive-header">
            <div className="archive-title">
              <span className="archive-icon">📦</span>
              Archive
            </div>
            <div className="archive-search">
              <input 
                type="text" 
                placeholder="Search" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Filters */}
          <div className="filters">
            <select 
              value={selectedCourse} 
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              {courses.map(course => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
            <select 
              value={selectedDepartment} 
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Archive Table */}
          <div className="archive-table-container">
            <table className="archive-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Course/Rank</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                      Loading archived records...
                    </td>
                  </tr>
                ) : archivedRecords.length > 0 ? (
                  archivedRecords.map(record => (
                    <tr key={`${record.type}-${record.id}`}>
                      <td>
                        <span className={`badge badge-${record.type}`}>
                          {record.type === 'student' ? '🎓 Student' : '👥 Faculty'}
                        </span>
                      </td>
                      <td>{record.name}</td>
                      <td>{record.identifier}</td>
                      <td>{record.course || '-'}</td>
                      <td>{record.department || '-'}</td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-undo" 
                            onClick={() => handleRestore(record.type, record.id, record.name)}
                            disabled={loading}
                          >
                            ↶ Restore
                          </button>
                          <button 
                            className="btn-delete" 
                            onClick={() => handleDelete(record.type, record.id, record.name)}
                            disabled={loading}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                      No archived records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
