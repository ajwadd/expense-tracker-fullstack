import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
});

export const expenseAPI = {
    getAll: (params) => api.get('/expenses', { params }),
    getById: (id) => api.get(`/expenses/${id}`),
    create: (data) => api.post('/expenses', data),
    update: (id, data) => api.put(`/expenses/${id}`, data),
    delete: (id) => api.delete(`/expenses/${id}`),
    getSummary: (month, year) =>
        api.get('/expenses/summary', { params: { month, year } }),
    getMonths: () => api.get('/expenses/months'),
    getMonthlyTrend: (year) =>
        api.get('/expenses/monthly-trend', { params: { year } }),
};

export const categoryAPI = {
    getAll: () => api.get('/categories'),
    create: (data) => api.post('/categories', data),
    update: (id, data) => api.put(`/categories/${id}`, data),
};

export default api;
