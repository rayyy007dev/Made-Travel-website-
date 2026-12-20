import { deleteJson, getJson, patchJson, postJson, putJson } from './api.js';

const TOKEN_STORAGE_KEY = 'hyderabad_made_admin_token';

export function getStoredAdminToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAdminToken(token) {
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function loginAdmin(password) {
  return postJson('admin/login.php', { password });
}

export function getAdminSession(token) {
  return getJson('admin/me.php', token);
}

export function logoutAdmin(token) {
  return postJson('admin/logout.php', {}, token);
}

export function changeAdminPassword(token, payload) {
  return postJson('admin/change-password.php', payload, token);
}

export function fetchAdminPackages(token) {
  return getJson('admin/packages.php', token);
}

export function createPackage(token, payload) {
  return postJson('admin/packages.php', payload, token);
}

export function updatePackage(token, id, payload) {
  return putJson(`admin/packages.php?id=${encodeURIComponent(id)}`, { id, ...payload }, token);
}

export function togglePackageActive(token, id, isActive) {
  return patchJson(
    `admin/packages.php?id=${encodeURIComponent(id)}`,
    { id, is_active: isActive },
    token
  );
}

export function deletePackage(token, id) {
  return deleteJson(`admin/packages.php?id=${encodeURIComponent(id)}`, { id }, token);
}

export function fetchAdminBookings(token) {
  return getJson('admin/bookings.php', token);
}

export function updateBookingStatus(token, id, status) {
  return patchJson(
    `admin/bookings.php?id=${encodeURIComponent(id)}`,
    { id, status },
    token
  );
}
