import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/users';

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token || localStorage.getItem('token')}`,
  'Cache-Control': 'no-cache',
});

export const getUserProfile = (token) =>
  axios.get(`${BASE_URL}/profile`, { headers: authHeaders(token) });

export const updateUserProfile = (data, token) =>
  axios.put(`${BASE_URL}/profile`, data, { headers: authHeaders(token) });

export const changePassword = (data, token) =>
  axios.put(`${BASE_URL}/change-password`, data, { headers: authHeaders(token) });

export const updateEmailPreference = (is_email_receive, token) =>
  axios.put(`${BASE_URL}/email-receive`, { is_email_receive }, { headers: authHeaders(token) });
