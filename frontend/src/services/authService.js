import { apiRequest } from './api.js';

export async function registerAccount(payload) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function loginAccount(payload) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function logoutAccount() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export async function fetchCurrentUser() {
  const res = await apiRequest('/auth/me');
  return res.data.user;
}
