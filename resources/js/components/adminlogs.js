import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      alert('Please enter username and password.');
      return;
    }
    setLoading(true);
    
    // Simulate login authentication
    setTimeout(() => {
      // In production, you would verify credentials with your backend
      // For now, we'll accept any non-empty credentials
      if (username.trim() && password) {
        // Navigate to dashboard on successful login
        navigate('/dashboard');
      } else {
        setLoading(false);
        alert('Invalid credentials');
        setPassword('');
      }
    }, 900);
  };

  return (
    <div className="auth-page">
      <div className="auth-layout">
        <div className="auth-branding">
          <h1>TaHoSiSig University</h1>
        </div>
        
        <div className="signin">
          <div className="card" role="region" aria-label="Sign in">
            <div className="card-header">
              <img src="/images/logo.png" alt="TaHoSiSig University Logo" className="card-logo" />
            </div>

            <h2>TaHoSiSig University</h2>
            <p className="welcome">Welcome Back!</p>

            <form id="admin-login-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  className="form-input"
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="password-wrapper">
                  <input
                    className="form-input"
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="pw-toggle"
                    aria-label="Toggle password visibility"
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </button>
                </div>
              </div>

              <div className="checkbox-row">
                <label className="checkbox-label">
                  <input type="checkbox" name="remember" />
                  Remember me
                </label>
                <a className="forgot-link" href="#">Forgot Password?</a>
              </div>

              <button type="submit" className="login-btn" id="login-btn" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="signup-prompt">
              Don't have an account? <a href="#" className="signup-link">Sign Up</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}