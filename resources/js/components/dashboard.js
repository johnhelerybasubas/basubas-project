import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import { dashboardAPI } from '../services/api';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_students: 0,
    total_faculty: 0,
    total_courses: 0,
    total_departments: 0
  });
  const [studentsPerCourse, setStudentsPerCourse] = useState([]);
  const [facultyPerDept, setFacultyPerDept] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getData();
      
      if (response.data.success) {
        const data = response.data.data;
        setStats(data.stats);
        setStudentsPerCourse(data.students_per_course || []);
        setFacultyPerDept(data.faculty_per_department || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Prepare pie chart data from real data
  const pieData = {
    labels: studentsPerCourse.map(item => item.course || 'Unknown'),
    datasets: [
      {
        data: studentsPerCourse.map(item => item.count),
        backgroundColor: ['#6C5CE7', '#00B894', '#FFB86B', '#A29BFE', '#74B9FF', '#FD79A8', '#FDCB6E', '#55EFC4', '#81ECEC', '#B2BEC3'],
        borderWidth: 0,
      },
    ],
  };

  // Prepare line chart data from real data
  const lineData = {
    labels: facultyPerDept.map(item => item.department || 'Unknown'),
    datasets: [
      {
        label: 'Faculty Members',
        data: facultyPerDept.map(item => item.count),
        borderColor: '#7e57ff',
        backgroundColor: 'rgba(126,87,255,0.06)',
        tension: 0.35,
        fill: true,
        pointRadius: 3,
      },
    ],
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
          <button className="menu-item active">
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

      <main className="main-area">
        <header className="topbar">
          <h3>Dashboard</h3>
          <input type="text" placeholder="Search" />
        </header>

        <section className="hero">
          <div className="hero-title">
            <h2>Welcome to TaHoSiSig Portal</h2>
            <p>Stay informed with the latest updates across your campus</p>
          </div>

          <div className="stat-cards">
            <div className="stat-card" onClick={() => navigate('/students')} style={{cursor: 'pointer'}}>
              <div className="stat-icon">🎓</div>
              <div className="stat-value">{loading ? '...' : stats.total_students.toLocaleString()}</div>
              <div className="stat-label">Total Students</div>
            </div>

            <div className="stat-card" onClick={() => navigate('/faculty')} style={{cursor: 'pointer'}}>
              <div className="stat-icon">👥</div>
              <div className="stat-value">{loading ? '...' : stats.total_faculty.toLocaleString()}</div>
              <div className="stat-label">Total Faculty</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-value">{loading ? '...' : stats.total_courses}</div>
              <div className="stat-label">Courses</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🏛️</div>
              <div className="stat-value">{loading ? '...' : stats.total_departments}</div>
              <div className="stat-label">Departments</div>
            </div>
          </div>
        </section>

        <section className="charts">
          <div className="chart-card">
            <h4>Students per Course</h4>
            <div className="chart-wrap">
              {loading ? (
                <div style={{textAlign: 'center', padding: '40px'}}>Loading...</div>
              ) : studentsPerCourse.length > 0 ? (
                <Pie data={pieData} options={{ plugins: { legend: { position: 'bottom' } } }} />
              ) : (
                <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>No data available</div>
              )}
            </div>
            <ul className="legend-list">
              {studentsPerCourse.slice(0, 5).map((item, index) => {
                const colors = ['#6C5CE7', '#00B894', '#FFB86B', '#A29BFE', '#74B9FF'];
                return (
                  <li key={index}>
                    <span className="dot" style={{background: colors[index % colors.length]}}></span>
                    {item.course || 'Unknown'} <strong>{item.count}</strong>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="chart-card">
            <h4>Faculty per Department</h4>
            <div className="chart-wrap">
              {loading ? (
                <div style={{textAlign: 'center', padding: '40px'}}>Loading...</div>
              ) : facultyPerDept.length > 0 ? (
                <Line data={lineData} options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
              ) : (
                <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>No data available</div>
              )}
            </div>
            <ul className="legend-list small">
              {facultyPerDept.slice(0, 5).map((item, index) => (
                <li key={index}>
                  {item.department || 'Unknown'} <strong>{item.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}