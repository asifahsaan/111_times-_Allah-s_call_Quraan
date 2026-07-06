const ACCESS_KEY = "quraan111_access";
const REFRESH_KEY = "quraan111_refresh";
const USERNAME_KEY = "quraan111_username";
const PENDING_PREFS_KEY = "quraan111_pending_prefs";

export interface PendingPreferences {
  preferred_language: "roman_urdu" | "english" | "bilingual";
  learning_level: "beginner" | "intermediate" | "deep_study";
  goal: "daily_action" | "topic_search" | "complete_111";
}

/** Onboarding picks made before the user has an account — applied to their profile right after login/register. */
export function savePendingPreferences(prefs: PendingPreferences) {
  localStorage.setItem(PENDING_PREFS_KEY, JSON.stringify(prefs));
}

export function consumePendingPreferences(): PendingPreferences | null {
  const raw = localStorage.getItem(PENDING_PREFS_KEY);
  if (!raw) return null;
  localStorage.removeItem(PENDING_PREFS_KEY);
  try {
    return JSON.parse(raw) as PendingPreferences;
  } catch {
    return null;
  }
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function getUsername(): string | null {
  return localStorage.getItem(USERNAME_KEY);
}

export function isLoggedIn(): boolean {
  return Boolean(getAccessToken());
}

export function storeSession(access: string, refresh: string, username: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
  localStorage.setItem(USERNAME_KEY, username);
}

export function storeAccessToken(access: string) {
  localStorage.setItem(ACCESS_KEY, access);
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USERNAME_KEY);
}
