import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/wallets';

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  'Cache-Control': 'no-cache',
});

export const getWallets = (token) =>
  axios.get(BASE_URL, { headers: authHeaders(token) });

export const createWallet = (data, token) =>
  axios.post(BASE_URL, data, { headers: authHeaders(token) });
