/**
 * The JWT is kept in browser storage so the session survives a reload.
 * "Remember me" chooses localStorage (persistent) or sessionStorage (tab only).
 * Passwords and user records always live in the database, never here.
 */
const KEY = 'taskflow.token';

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || null;

export function setToken(token, remember = false) {
  clearToken();
  if (remember) localStorage.setItem(KEY, token);
  else sessionStorage.setItem(KEY, token);
}

export function clearToken() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}
