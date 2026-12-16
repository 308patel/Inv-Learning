import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/invites';

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
  'Cache-Control': 'no-cache',
});

export const getInvitations = (token) =>
  axios.get(`${BASE_URL}/get-invitations`, { headers: authHeaders(token) });

export const addInvitation = (data, token) =>
  axios.post(`${BASE_URL}/add-invitation`, data, { headers: authHeaders(token) });

export const respondToInvitation = (invitation_id, status, token) =>
  axios.post(`${BASE_URL}/accept-reject-invitation`, { invitation_id, status }, { headers: authHeaders(token) });
