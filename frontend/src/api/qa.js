import api from './axios';

export const analyze = (data) => api.post('/api/qa/analyze', data);

export const getHistory = () => api.get('/api/qa/history');

export const fetchPR = (url) => api.post('/api/qa/fetch-pr', { url });

export const chat = (message, context) =>
  api.post('/api/qa/chat', { message, context });

export const simulate = (test_cases, risk_score) =>
  api.post('/api/qa/simulate', { test_cases, risk_score });

export const downloadReport = (runId) =>
  api.get(`/api/qa/download-report?run_id=${runId}`);
