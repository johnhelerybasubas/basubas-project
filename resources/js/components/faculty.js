import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { facultyAPI } from '../services/api';

export default function Faculty() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRank, setSelectedRank] = useState('All Ranks');
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingFacultyId, setEditingFacultyId] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    sex: '',
    employeeId: '',
    facultyRank: '',
    department: '',
    employmentType: '',
    dateHired: '',
    email: '',
    phone: '',
    address: '',
    profilePicture: null
  });

  const facultyRanks = [
    'Assistant Professor',
    'Associate Professor',
    'Professor',
    'Instructor',
    'Lecturer'
  ];

  // Dynamic departments from backend
  const [departments, setDepartments] = useState([]);

  const employmentTypes = ['Full-Time', 'Part-Time'];

  const sexOptions = ['Male', 'Female'];

  // Sample faculty data (this will be replaced with actual data later)
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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

  // Fetch faculty members on component mount
  useEffect(() => {
    fetchFaculties();
    fetchDepartments();
  }, []);

  // Fetch faculty from API
  const fetchFaculties = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        search: searchTerm,
        rank: selectedRank,
        department: selectedDepartment
      };
      const response = await facultyAPI.getAll(params);
      if (response.data.success) {
        setFaculties(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching faculty:', err);
      setError('Failed to load faculty members. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchFaculties();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedRank, selectedDepartment]);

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
      
      console.log('Submitting form data:', formData);
      const response = await facultyAPI.create(formData);
      console.log('Response:', response);
      
      if (response.data.success) {
        alert('Faculty member added successfully!');
        setShowAddForm(false);
        // Reset form
        setFormData({
          firstName: '',
          middleName: '',
          lastName: '',
          dateOfBirth: '',
          sex: '',
          employeeId: '',
          facultyRank: '',
          department: '',
          employmentType: '',
          dateHired: '',
          email: '',
          phone: '',
          address: '',
          profilePicture: null
        });
        // Refresh the faculty list
        fetchFaculties();
      }
    } catch (err) {
      console.error('Full error object:', err);
      console.error('Error response:', err.response);
      console.error('Error response data:', err.response?.data);
      
      if (err.response && err.response.data && err.response.data.errors) {
        const errors = err.response.data.errors;
        const errorMessages = Object.values(errors).flat().join('\n');
        alert('Validation errors:\n' + errorMessages);
      } else if (err.response && err.response.data && err.response.data.message) {
        alert('Error: ' + err.response.data.message);
      } else if (err.message) {
        alert('Error: ' + err.message + '\n\nPlease check the browser console for details.');
      } else {
        alert('Failed to add faculty member. Please try again.');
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
      employeeId: '',
      facultyRank: '',
      department: '',
      employmentType: '',
      dateHired: '',
      email: '',
      phone: '',
      address: '',
      profilePicture: null
    });
  };

  const handleEdit = (faculty) => {
    // Pre-fill form with faculty data
    setFormData({
      firstName: faculty.first_name,
      middleName: faculty.middle_name || '',
      lastName: faculty.last_name,
      dateOfBirth: faculty.date_of_birth,
      sex: faculty.sex,
      employeeId: faculty.employee_id,
      facultyRank: faculty.faculty_rank,
      department: faculty.department,
      employmentType: faculty.employment_type || '',
      dateHired: faculty.date_hired,
      email: faculty.email,
      phone: faculty.phone,
      address: faculty.address,
      profilePicture: null
    });
    setEditingFacultyId(faculty.id);
    setShowEditForm(true);
    setShowAddForm(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      const response = await facultyAPI.update(editingFacultyId, formData);
      
      if (response.data.success) {
        alert('Faculty member updated successfully!');
        setShowEditForm(false);
        setEditingFacultyId(null);
        // Reset form
        setFormData({
          firstName: '',
          middleName: '',
          lastName: '',
          dateOfBirth: '',
          sex: '',
          employeeId: '',
          facultyRank: '',
          department: '',
          employmentType: '',
          dateHired: '',
          email: '',
          phone: '',
          address: '',
          profilePicture: null
        });
        // Refresh the faculty list
        fetchFaculties();
      }
    } catch (err) {
      console.error('Error updating faculty:', err);
      if (err.response && err.response.data && err.response.data.errors) {
        const errors = err.response.data.errors;
        const errorMessages = Object.values(errors).flat().join('\n');
        alert('Validation errors:\n' + errorMessages);
      } else {
        alert('Failed to update faculty member. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setShowEditForm(false);
    setEditingFacultyId(null);
    setError(null);
    setFormData({
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: '',
      sex: '',
      employeeId: '',
      facultyRank: '',
      department: '',
      employmentType: '',
      dateHired: '',
      email: '',
      phone: '',
      address: '',
      profilePicture: null
    });
  };

  const handleArchive = async (id) => {
    if (confirm('Are you sure you want to archive this faculty member?')) {
      try {
        setLoading(true);
        const response = await facultyAPI.archive(id);
        if (response.data.success) {
          alert('Faculty member archived successfully!');
          fetchFaculties();
        }
      } catch (err) {
        console.error('Error archiving faculty:', err);
        alert('Failed to archive faculty member. Please try again.');
      } finally {
        setLoading(false);
      }
    }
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
          <button className="menu-item active">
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
              <span className="page-icon">👥</span>
              Faculty
            </h3>
          </div>
            <input type="text" placeholder="Search" />
        </header>

        <section className="faculty-hero">
          <h2>Faculty Management</h2>
          <p>Manage faculty members and their information</p>
        </section>

        {/* Add New Faculty Form */}
        {!showAddForm && !showEditForm && (
          <div className="add-faculty-trigger">
            <button className="btn-add-faculty" onClick={() => setShowAddForm(true)} disabled={loading}>
              + Add Faculty Member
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
          <section className="add-faculty-section">
            <h3>Add Faculty Member</h3>
            <p className="section-description">Fill in the details to add a new faculty member to the system.</p>

            <form onSubmit={handleSubmit} className="faculty-form">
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

              {/* Faculty Info */}
              <div className="form-section">
                <h4>Faculty Info</h4>
                <div className="form-grid">
                  <input
                    type="text"
                    name="employeeId"
                    placeholder="Employee ID"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    required
                  />
                  <select
                    name="facultyRank"
                    value={formData.facultyRank}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Faculty Rank</option>
                    {facultyRanks.map(rank => (
                      <option key={rank} value={rank}>{rank}</option>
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
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Employment Type</option>
                    {employmentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    name="dateHired"
                    placeholder="Date Hired"
                    value={formData.dateHired}
                    onChange={handleInputChange}
                    required
                  />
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
                  {loading ? 'Adding...' : 'Add Faculty'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Edit Faculty Form */}
        {showEditForm && (
          <section className="add-faculty-section">
            <h3>Edit Faculty Member</h3>
            <p className="section-description">Update the faculty member information below.</p>

            <form onSubmit={handleUpdate} className="faculty-form">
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

              {/* Faculty Info */}
              <div className="form-section">
                <h4>Faculty Info</h4>
                <div className="form-grid">
                  <input
                    type="text"
                    name="employeeId"
                    placeholder="Employee ID"
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    required
                  />
                  <select
                    name="facultyRank"
                    value={formData.facultyRank}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Faculty Rank</option>
                    {facultyRanks.map(rank => (
                      <option key={rank} value={rank}>{rank}</option>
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
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Employment Type</option>
                    {employmentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    name="dateHired"
                    placeholder="Date Hired"
                    value={formData.dateHired}
                    onChange={handleInputChange}
                    required
                  />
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
                  {loading ? 'Updating...' : 'Update Faculty'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* List of Faculty */}
        <section className="faculty-list-section">
          <h3>List of Faculty</h3>

          <div className="filters">
            <input
              type="text"
              placeholder="🔍 Search"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              value={selectedRank}
              onChange={(e) => setSelectedRank(e.target.value)}
              className="filter-select"
            >
              <option>All Ranks</option>
              {facultyRanks.map(rank => (
                <option key={rank} value={rank}>{rank}</option>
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

          {faculties.length === 0 ? (
            <div className="no-faculty">
              <p>{loading ? 'Loading faculty members...' : 'No faculty members found. Add a new faculty member to get started.'}</p>
            </div>
          ) : (
            <div className="faculty-grid">
              {faculties.map((faculty) => (
                <div key={faculty.id} className="faculty-card">
                  <div className="faculty-info">
                    <h4>{faculty.first_name} {faculty.middle_name} {faculty.last_name}</h4>
                    <p><strong>Employee ID:</strong> {faculty.employee_id}</p>
                    <p><strong>Date of Birth:</strong> {new Date(faculty.date_of_birth).toLocaleDateString()}</p>
                    <p><strong>Sex:</strong> {faculty.sex}</p>
                    <p><strong>Faculty Rank:</strong> {faculty.faculty_rank}</p>
                    <p><strong>Department:</strong> {faculty.department}</p>
                    <p><strong>Date Hired:</strong> {new Date(faculty.date_hired).toLocaleDateString()}</p>
                    <p><strong>Email:</strong> {faculty.email}</p>
                    <p><strong>Phone:</strong> {faculty.phone}</p>
                    <p><strong>Address:</strong> {faculty.address}</p>
                  </div>
                  <div className="faculty-actions">
                    <button className="btn-edit" onClick={() => handleEdit(faculty)} disabled={loading}>
                      ✏️ Edit
                    </button>
                    <button className="btn-archive" onClick={() => handleArchive(faculty.id)} disabled={loading}>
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
