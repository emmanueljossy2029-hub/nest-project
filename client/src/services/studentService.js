import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const extractApiError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  if (error?.response?.data) {
    return {
      status: error.response.status,
      message: error.response.data.message || fallbackMessage,
      errors: error.response.data.errors || {},
    };
  }

  if (error?.request) {
    return {
      status: 0,
      message: 'Unable to reach the server. Please verify the backend API is running.',
      errors: {},
    };
  }

  return {
    status: 0,
    message: error?.message || fallbackMessage,
    errors: {},
  };
};

const cleanQueryParams = (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

const studentService = {
  async getHealth() {
    const response = await apiClient.get('/health');
    return response.data;
  },

  async getStats() {
    const response = await apiClient.get('/students/stats');
    return response.data;
  },

  async getStudents(params = {}) {
    const response = await apiClient.get('/students', {
      params: cleanQueryParams(params),
    });
    return response.data;
  },

  async getStudentById(id) {
    const response = await apiClient.get(`/students/${id}`);
    return response.data;
  },

  async createStudent(studentData) {
    const response = await apiClient.post('/students', studentData);
    return response.data;
  },

  async updateStudent(id, studentData) {
    const response = await apiClient.put(`/students/${id}`, studentData);
    return response.data;
  },

  async deleteStudent(id) {
    const response = await apiClient.delete(`/students/${id}`);
    return response.data;
  },
};

export default studentService;
