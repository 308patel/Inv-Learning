import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/users';

export const loginUser = (data) =>
  axios.post(`${BASE_URL}/login`, data, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
  });

export const registerUser = (data) =>
  axios.post(`${BASE_URL}/register`, data, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
  });

export const forgotPassword = (email) =>
  axios.post(`${BASE_URL}/forgot-password`, { email });

export const resetPassword = (token, password) =>
  axios.post(`${BASE_URL}/reset-password`, { token, password });
