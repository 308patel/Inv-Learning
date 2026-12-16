import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/transactions';

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
  'Cache-Control': 'no-cache',
});

export const getTransactions = (token, filters = {}, page = 1) => {
  const { search, category, startDate, endDate } = filters;
  let url = `${BASE_URL}?page=${page}&limit=5`;
  if (search) url += `&search=${search}`;
  if (category && category !== 'All') url += `&category=${category}`;
  if (startDate) url += `&startDate=${startDate}`;
  if (endDate) url += `&endDate=${endDate}`;
  return axios.get(url, { headers: authHeaders(token) });
};

export const createTransaction = (data, token) =>
  axios.post(BASE_URL, data, { headers: authHeaders(token) });
