import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Profile data state
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    role: '',
    status: '',
    profilePicture: null
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Fetch user profile on mount
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      // Get token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        // If no token, set default values and don't make API call
        console.log('No authentication token found, using default values');
        setProfileData({
          fullName: 'John Helery Basubas',
          email: 'admin@gmail.com',
          role: 'Admin',
          status: 'Active',
          profilePicture: null
        });
        setLoading(false);
        return;
      }
      
      // Replace with your actual API endpoint
      const response = await axios.get('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.data.success) {
        setProfileData({
          fullName: response.data.data.fullName || 'John Helery Basubas',
          email: response.data.data.email || 'admin@gmail.com',
          role: response.data.data.role || 'Admin',
          status: response.data.data.status || 'Active',
          profilePicture: response.data.data.profile_picture || null
        });
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      // Set default values if API fails
      setProfileData({
        fullName: 'John Helery Basubas',
        email: 'admin@gmail.com',
        role: 'Admin',
        status: 'Active',
        profilePicture: null
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      // Demo mode - just show success message
      setMessage('Profile updated successfully! (demo mode - no server save)');
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    try {
      const response = await axios.put('/api/user/profile', {
        fullName: profileData.fullName,
        email: profileData.email
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setMessage('Profile updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, JPG, GIF)');
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2048 * 1024) {
      setError('Image size should not exceed 2MB');
      setTimeout(() => setError(''), 3000);
      return;
    }

    // For demo purposes without authentication, use a local preview
    const token = localStorage.getItem('token');
    if (!token) {
      // Create a local URL for the image preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({
          ...profileData,
          profilePicture: reader.result
        });
        setMessage('Profile picture updated locally (demo mode - no server upload)');
        setTimeout(() => setMessage(''), 3000);
      };
      reader.readAsDataURL(file);
      return;
    }

    setUploading(true);
    setMessage('');
    setError('');

    try {
      const formData = new FormData();
      formData.append('profile_picture', file);

      const response = await axios.post('/api/user/profile-picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
      });

      if (response.data.success) {
        setProfileData({
          ...profileData,
          profilePicture: response.data.data.profile_picture
        });
        setMessage('Profile picture uploaded successfully!');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error uploading profile picture:', err);
      setError(err.response?.data?.message || 'Failed to upload profile picture');
      setTimeout(() => setError(''), 3000);
    } finally {
      setUploading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    // Validate passwords match
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match!');
      setLoading(false);
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Validate password length
    if (passwordData.newPassword.length < 8) {
      setError('Password must be at least 8 characters long!');
      setLoading(false);
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      // Demo mode - just show success message and clear form
      setMessage('Password changed successfully! (demo mode - no server save)');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    try {
      const response = await axios.put('/api/user/change-password', {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword,
        new_password_confirmation: passwordData.confirmPassword
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setMessage('Password changed successfully!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error changing password:', err);
      setError(err.response?.data?.message || 'Failed to change password');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    // Clear session/token
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Clear axios authorization header
    delete axios.defaults.headers.common['Authorization'];
    
    // Close modal
    setShowLogoutModal(false);
    
    // Redirect to root URL
    window.location.href = 'http://127.0.0.1:8000/';
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  return (
    <div className="profile-page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="user-profile" onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
          <div className="profile-pic" style={{ position: 'relative' }}>
            <img 
              src={profileData.profilePicture || "/images/default-avatar.png"} 
              alt="User"
              style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '50%' }}
              onError={(e) => e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="16">JH</text></svg>'}
            />
          </div>
          <div className="user-info">
            <div className="user-name">{profileData.fullName}</div>
            <div className="user-role">{profileData.role}</div>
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
          <button className="menu-item" onClick={() => navigate('/settings')}>
            <span className="menu-icon">⚙️</span>
            Settings
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <h3>My Profile</h3>
          </div>
        </header>

        <div className="profile-content">
          {/* Welcome Banner */}
          <div className="welcome-banner">
            <div className="banner-content">
              <div className="banner-avatar">
                <img 
                  src={profileData.profilePicture || "/images/default-avatar.png"}
                  alt="User Avatar"
                  style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                  onError={(e) => e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="32">JH</text></svg>'}
                />
                <label htmlFor="profile-picture-upload" className="upload-overlay" title="Change profile picture">
                  <input
                    type="file"
                    id="profile-picture-upload"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    style={{ display: 'none' }}
                  />
                  📷
                </label>
              </div>
              <div className="banner-info">
                <h2>Welcome, {profileData.fullName.split(' ')[0]}!</h2>
                <p className="user-title">{profileData.role} User</p>
                <p className="user-email">{profileData.email}</p>
                <p className="user-meta">
                  <span>Role: {profileData.role}</span> | 
                  <span> Status: {profileData.status}</span>
                </p>
              </div>
            </div>
            <div className="banner-actions">
              <button className="btn-logout" onClick={handleLogout}>
                Log out
              </button>
            </div>
          </div>

          {/* Success/Error Messages */}
          {message && (
            <div className="alert alert-success">
              {message}
            </div>
          )}
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {/* Profile Forms Section */}
          <div className="profile-forms">
            <div className="section-header">
              <h3>My Profile</h3>
            </div>

            <div className="forms-container">
              {/* Profile Information Form */}
              <div className="form-card">
                <h4>Profile Information</h4>
                <form onSubmit={handleProfileUpdate}>
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name*</label>
                    <input
                      type="text"
                      id="fullName"
                      value={profileData.fullName}
                      onChange={(e) => setProfileData({...profileData, fullName: e.target.value})}
                      placeholder="Admin User"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address*</label>
                    <input
                      type="email"
                      id="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      placeholder="admin@gmail.com"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-update" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                </form>
              </div>

              {/* Change Password Form */}
              <div className="form-card">
                <h4>Change Password</h4>
                <form onSubmit={handlePasswordChange}>
                  <div className="form-group">
                    <label htmlFor="currentPassword">Current Password*</label>
                    <input
                      type="password"
                      id="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      placeholder="Enter current password"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="newPassword">New Password*</label>
                    <input
                      type="password"
                      id="newPassword"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      placeholder="Enter new password"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm New Password*</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      placeholder="Confirm new password"
                      required
                    />
                  </div>

                  <button type="submit" className="btn-update" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal-overlay" onClick={cancelLogout}>
          <div className="modal-content logout-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Log Out</h3>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to Log out</p>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={cancelLogout}>
                Cancel
              </button>
              <button className="btn-confirm-logout" onClick={confirmLogout}>
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
