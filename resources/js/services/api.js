import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Configure axios defaults
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Student API
export const studentAPI = {
  // Get all students with optional filters
  getAll: (params = {}) => {
    return axios.get(`${API_BASE_URL}/students`, { params });
  },

  // Get single student by ID
  getById: (id) => {
    return axios.get(`${API_BASE_URL}/students/${id}`);
  },

  // Create new student
  create: (data) => {
    // If there's a profile picture, use FormData
    if (data.profilePicture) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
          if (key === 'profilePicture') {
            formData.append('profile_picture', data[key]);
          } else {
            // Convert camelCase to snake_case
            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
            formData.append(snakeKey, data[key]);
          }
        }
      });
      return axios.post(`${API_BASE_URL}/students`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    
    // Convert camelCase to snake_case for API
    const apiData = {
      first_name: data.firstName,
      middle_name: data.middleName,
      last_name: data.lastName,
      date_of_birth: data.dateOfBirth,
      sex: data.sex,
      student_id: data.studentId,
      course: data.course,
      department: data.department,
      year_level: data.yearLevel,
      academic_year: data.academicYear,
      email: data.email,
      phone: data.phone,
      address: data.address
    };
    
    return axios.post(`${API_BASE_URL}/students`, apiData);
  },

  // Update student
  update: (id, data) => {
    if (data.profilePicture) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
          if (key === 'profilePicture') {
            formData.append('profile_picture', data[key]);
          } else {
            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
            formData.append(snakeKey, data[key]);
          }
        }
      });
      formData.append('_method', 'PUT');
      return axios.post(`${API_BASE_URL}/students/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }

    const apiData = {
      first_name: data.firstName,
      middle_name: data.middleName,
      last_name: data.lastName,
      date_of_birth: data.dateOfBirth,
      sex: data.sex,
      student_id: data.studentId,
      course: data.course,
      department: data.department,
      year_level: data.yearLevel,
      academic_year: data.academicYear,
      email: data.email,
      phone: data.phone,
      address: data.address
    };
    
    return axios.put(`${API_BASE_URL}/students/${id}`, apiData);
  },

  // Archive student
  archive: (id) => {
    return axios.post(`${API_BASE_URL}/students/${id}/archive`);
  },

  // Restore archived student
  restore: (id) => {
    return axios.post(`${API_BASE_URL}/students/${id}/restore`);
  },

  // Get archived students
  getArchived: () => {
    return axios.get(`${API_BASE_URL}/students/archived/list`);
  },

  // Delete student permanently
  delete: (id) => {
    return axios.delete(`${API_BASE_URL}/students/${id}`);
  }
};

// Faculty API
export const facultyAPI = {
  // Get all faculty members with optional filters
  getAll: (params = {}) => {
    return axios.get(`${API_BASE_URL}/faculties`, { params });
  },

  // Get single faculty by ID
  getById: (id) => {
    return axios.get(`${API_BASE_URL}/faculties/${id}`);
  },

  // Create new faculty
  create: (data) => {
    // If there's a profile picture, use FormData
    if (data.profilePicture) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
          if (key === 'profilePicture') {
            formData.append('profile_picture', data[key]);
          } else {
            // Convert camelCase to snake_case
            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
            formData.append(snakeKey, data[key]);
          }
        }
      });
      return axios.post(`${API_BASE_URL}/faculties`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    
    // Convert camelCase to snake_case for API
    const apiData = {
      first_name: data.firstName,
      middle_name: data.middleName,
      last_name: data.lastName,
      date_of_birth: data.dateOfBirth,
      sex: data.sex,
      employee_id: data.employeeId,
      faculty_rank: data.facultyRank,
      department: data.department,
      employment_type: data.employmentType,
      date_hired: data.dateHired,
      email: data.email,
      phone: data.phone,
      address: data.address
    };
    
    return axios.post(`${API_BASE_URL}/faculties`, apiData);
  },

  // Update faculty
  update: (id, data) => {
    if (data.profilePicture) {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
          if (key === 'profilePicture') {
            formData.append('profile_picture', data[key]);
          } else {
            const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
            formData.append(snakeKey, data[key]);
          }
        }
      });
      formData.append('_method', 'PUT');
      return axios.post(`${API_BASE_URL}/faculties/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }

    const apiData = {
      first_name: data.firstName,
      middle_name: data.middleName,
      last_name: data.lastName,
      date_of_birth: data.dateOfBirth,
      sex: data.sex,
      employee_id: data.employeeId,
      faculty_rank: data.facultyRank,
      department: data.department,
      employment_type: data.employmentType,
      date_hired: data.dateHired,
      email: data.email,
      phone: data.phone,
      address: data.address
    };
    
    return axios.put(`${API_BASE_URL}/faculties/${id}`, apiData);
  },

  // Archive faculty
  archive: (id) => {
    return axios.post(`${API_BASE_URL}/faculties/${id}/archive`);
  },

  // Restore archived faculty
  restore: (id) => {
    return axios.post(`${API_BASE_URL}/faculties/${id}/restore`);
  },

  // Get archived faculty members
  getArchived: () => {
    return axios.get(`${API_BASE_URL}/faculties/archived/list`);
  },

  // Delete faculty permanently
  delete: (id) => {
    return axios.delete(`${API_BASE_URL}/faculties/${id}`);
  }
};

// Dashboard API
export const dashboardAPI = {
  // Get dashboard statistics
  getStats: () => {
    return axios.get(`${API_BASE_URL}/dashboard/stats`);
  },

  // Get comprehensive dashboard data
  getData: () => {
    return axios.get(`${API_BASE_URL}/dashboard/data`);
  },

  // Get students per course
  getStudentsPerCourse: () => {
    return axios.get(`${API_BASE_URL}/dashboard/students-per-course`);
  },

  // Get faculty per department
  getFacultyPerDepartment: () => {
    return axios.get(`${API_BASE_URL}/dashboard/faculty-per-department`);
  },

  // Get students per department
  getStudentsPerDepartment: () => {
    return axios.get(`${API_BASE_URL}/dashboard/students-per-department`);
  }
};

// Archive API
export const archiveAPI = {
  // Get all archived records with filters
  getAll: (params = {}) => {
    return axios.get(`${API_BASE_URL}/archives`, { params });
  },

  // Get archive statistics
  getStats: () => {
    return axios.get(`${API_BASE_URL}/archives/stats`);
  },

  // Restore an archived record
  restore: (type, id) => {
    return axios.post(`${API_BASE_URL}/archives/${type}/${id}/restore`);
  },

  // Permanently delete an archived record
  delete: (type, id) => {
    return axios.delete(`${API_BASE_URL}/archives/${type}/${id}`);
  }
};

// Report API
export const reportAPI = {
  // Get student report data
  getStudentReport: (params = {}) => {
    return axios.get(`${API_BASE_URL}/reports/students`, { params });
  },

  // Get faculty report data
  getFacultyReport: (params = {}) => {
    return axios.get(`${API_BASE_URL}/reports/faculty`, { params });
  },

  // Export student report to CSV
  exportStudentReport: (params = {}) => {
    return axios.get(`${API_BASE_URL}/reports/students/export`, { 
      params,
      responseType: 'blob'
    });
  },

  // Export faculty report to CSV
  exportFacultyReport: (params = {}) => {
    return axios.get(`${API_BASE_URL}/reports/faculty/export`, { 
      params,
      responseType: 'blob'
    });
  }
};

export default { studentAPI, facultyAPI, dashboardAPI, archiveAPI, reportAPI };
