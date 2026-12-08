import api from './axios';

export const predictRisk = (data) => api.post('/api/predict-risk', data);
