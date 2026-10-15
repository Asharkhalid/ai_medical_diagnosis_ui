export function decodeToken(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

export function getToken() {
  return localStorage.getItem('token');
}

// Returns the decoded JWT payload only if a token exists, is well-formed,
// and has not passed its exp claim — a missing/malformed/expired token all
// resolve to "not authenticated" rather than silently defaulting to a role.
export function getValidPayload() {
  const token = getToken();
  if (!token) return null;

  const payload = decodeToken(token);
  if (!payload) return null;

  if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
    return null;
  }

  return payload;
}

export function isAuthenticated() {
  return getValidPayload() !== null;
}

export function getUserRole() {
  const payload = getValidPayload();
  return payload ? payload.role : null;
}

export function clearSession() {
  localStorage.removeItem('token');
}
