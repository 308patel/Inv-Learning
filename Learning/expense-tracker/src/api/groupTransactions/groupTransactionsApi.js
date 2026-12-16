import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/group-transactions';

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
});

export const getGroupTransactions = (groupId, token) =>
  axios.get(`${BASE_URL}/group/${groupId}`, { headers: authHeaders(token) });

export const getGroupBalances = (groupId, token) =>
  axios.get(`${BASE_URL}/balances/${groupId}`, { headers: authHeaders(token) });

export const createGroupTransaction = (data, token) =>
  axios.post(BASE_URL, data, { headers: authHeaders(token) });
