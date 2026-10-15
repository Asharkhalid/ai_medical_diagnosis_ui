import { getToken, getValidPayload, clearSession } from './auth';
import { extractFriendlyMessage } from './errorMessages';
import { redirectTo } from './navigation';
import { getGlobalToast } from '../context/ToastContext';

export const API_BASE = 'http://localhost:8000';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function handleSessionExpired(message) {
  clearSession();
  getGlobalToast()?.error(message);
  redirectTo('/login', { replace: true });
}

// Every non-public request in the app should go through this helper.
// It attaches the auth header, redirects to /login the moment a token is
// missing or expired (rather than letting the backend find out first),
// and turns error responses into short, non-technical messages.
export async function apiRequest(path, { method = 'GET', body, auth = true, isFormData = false } = {}) {
  if (auth) {
    const payload = getValidPayload();
    if (!payload) {
      handleSessionExpired('Please log in to continue.');
      throw new ApiError('Not authenticated', 401);
    }
  }

  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (auth) headers['Authorization'] = `Bearer ${getToken()}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      cache: 'no-store',
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.status === 401 && auth) {
    handleSessionExpired('Your session has expired. Please log in again.');
    throw new ApiError('Session expired', 401);
  }

  if (!response.ok) {
    throw new ApiError(extractFriendlyMessage(response.status, data), response.status);
  }

  return data;
}

// For binary downloads (e.g. PDF reports) rather than JSON responses.
// Triggers a real browser file download instead of returning the data.
export async function downloadFile(path, filename) {
  const payload = getValidPayload();
  if (!payload) {
    handleSessionExpired('Please log in to continue.');
    throw new ApiError('Not authenticated', 401);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
      cache: 'no-store',
    });
  } catch {
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0);
  }

  if (response.status === 401) {
    handleSessionExpired('Your session has expired. Please log in again.');
    throw new ApiError('Session expired', 401);
  }

  if (!response.ok) {
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    throw new ApiError(extractFriendlyMessage(response.status, data), response.status);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
