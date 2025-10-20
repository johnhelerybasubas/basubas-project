import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Report() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    department: '',
    email: '',
    report: ''
  });

  const departments = [
    'Liberal Arts',
    'Business',
    'Computer Studies Program',
    'Engineering',
    'Nursing'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Report data:', formData);
    alert('Report sent successfully!');
    // Reset form
    setFormData({
      name: '',
      department: '',
      email: '',
      report: ''
    });
  };

  return (
    <div className="report-page">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="user-profile">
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
          <button className="menu-item">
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

        {/* Report Form Section */}
        <div className="report-form-section">
          <h3>Make A Report</h3>

          <form onSubmit={handleSubmit} className="report-form">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="department">Department</label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept, index) => (
                  <option key={index} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="Your Email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="report">Report</label>
              <textarea
                id="report"
                name="report"
                placeholder="Placeholder content"
                value={formData.report}
                onChange={handleInputChange}
                required
                rows="6"
              ></textarea>
            </div>

            <button type="submit" className="btn-send-report">
              Send Report
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
