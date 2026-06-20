// Simple localStorage persistence. Structured so it could be swapped
// for a real database behind the same function signatures later.

const USER_KEY = "calibrate.user";
const DEC_KEY = "calibrate.decisions";

export function loadUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

export function loadDecisions() {
  try {
    const raw = localStorage.getItem(DEC_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveDecisions(decisions) {
  localStorage.setItem(DEC_KEY, JSON.stringify(decisions));
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
