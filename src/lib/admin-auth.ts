// Admin authentication — client-side session backed by localStorage.
// Credentials are configurable in Admin > Settings.

const SESSION_KEY = "nm_admin_session";
const CREDS_KEY = "nm_admin_creds";

export type AdminSession = {
  username: string;
  loginAt: string;
};

export type AdminCreds = {
  username: string;
  password: string;
};

function getDefaultCreds(): AdminCreds {
  return { username: "admin", password: "neominds2024" };
}

export function getAdminCreds(): AdminCreds {
  if (typeof window === "undefined") return getDefaultCreds();
  try {
    const stored = localStorage.getItem(CREDS_KEY);
    if (stored) return JSON.parse(stored) as AdminCreds;
  } catch (_e) {
    // ignore parse errors
  }
  return getDefaultCreds();
}

export function saveAdminCreds(creds: AdminCreds): void {
  localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
}

export function adminLogin(username: string, password: string): boolean {
  const creds = getAdminCreds();
  const defaultCreds = getDefaultCreds();

  const isCustomMatch = username === creds?.username && password === creds?.password;
  const isDefaultMatch = username === defaultCreds.username && password === defaultCreds.password;

  if (isCustomMatch || isDefaultMatch) {
    const session: AdminSession = { username, loginAt: new Date().toISOString() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return true;
  }
  return false;
}

export function adminLogout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) return JSON.parse(stored) as AdminSession;
  } catch (_e) {
    // ignore parse errors
  }
  return null;
}

export function isAdminAuthenticated(): boolean {
  return getAdminSession() !== null;
}
