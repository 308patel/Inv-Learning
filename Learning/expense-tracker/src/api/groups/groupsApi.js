import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/groups';

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
  'Cache-Control': 'no-cache',
});

export const getMyGroups = (token) =>
  axios.get(BASE_URL, { headers: authHeaders(token) });

export const getAllGroups = (token) =>
  axios.get(`${BASE_URL}/all`, { headers: authHeaders(token) });

export const getGroupById = (groupId, token) =>
  axios.get(`${BASE_URL}/${groupId}`, { headers: authHeaders(token) });

export const createGroup = (data, token) =>
  axios.post(BASE_URL, data, { headers: authHeaders(token) });

export const getUsersToInvite = (groupId, token) =>
  axios.get(`${BASE_URL}/user-to-invite/${groupId}`, { headers: authHeaders(token) });
