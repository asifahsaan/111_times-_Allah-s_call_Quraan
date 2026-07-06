import type {
  CourseModule,
  DirectMessageDetail,
  DirectMessageListItem,
  GuidedHelpResponse,
  JournalEntry,
  JourneyStats,
  Paginated,
  Profile,
  ProgressSummary,
  Topic,
} from "../types";
import { clearSession, getAccessToken, getRefreshToken, storeAccessToken, storeSession } from "./auth";

const BASE = "/api";

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function refreshAccessToken(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  const response = await fetch(`${BASE}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!response.ok) {
    clearSession();
    return false;
  }
  const data = await response.json();
  storeAccessToken(data.access);
  return true;
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };
  const token = getAccessToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE}${path}`, { ...options, headers });

  if (response.status === 401 && token && retry) {
    if (await refreshAccessToken()) return request<T>(path, options, false);
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.detail ?? JSON.stringify(body);
    } catch {
      /* keep default message */
    }
    throw new ApiError(response.status, message);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export { ApiError };

// ---- Public content ----

export interface MessageFilters {
  category?: string;
  topic?: string;
  q?: string;
  bookmarked?: boolean;
  completed?: boolean;
  page?: number;
}

export function fetchDirectMessages(filters: MessageFilters = {}) {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.topic) params.set("topic", filters.topic);
  if (filters.q) params.set("q", filters.q);
  if (filters.bookmarked) params.set("bookmarked", "true");
  if (filters.completed) params.set("completed", "true");
  if (filters.page) params.set("page", String(filters.page));
  const qs = params.toString();
  return request<Paginated<DirectMessageListItem>>(`/direct-addresses/${qs ? `?${qs}` : ""}`);
}

export function fetchDirectMessage(id: number) {
  return request<DirectMessageDetail>(`/direct-addresses/${id}/`);
}

export function fetchDailyMessage(afterOrder?: number) {
  const qs = afterOrder ? `?after=${afterOrder}` : "";
  return request<DirectMessageDetail>(`/daily-message/${qs}`);
}

export function fetchTopics() {
  return request<Topic[]>("/topics/");
}

export function fetchJourneyStats() {
  return request<JourneyStats>("/journey-stats/");
}

export function guidedHelpQuery(query: string, lang: "english" | "roman_urdu" = "english") {
  return request<GuidedHelpResponse>("/guided-help/query/", {
    method: "POST",
    body: JSON.stringify({ query, lang }),
  });
}

// ---- Learning (authenticated) ----

export function addBookmark(directAddressId: number) {
  return request<{ ok: boolean }>("/bookmarks/", {
    method: "POST",
    body: JSON.stringify({ direct_address_id: directAddressId }),
  });
}

export function removeBookmark(directAddressId: number) {
  return request<{ ok: boolean }>(`/bookmarks/${directAddressId}/`, { method: "DELETE" });
}

export function markActionDone(directAddressId: number) {
  return request<{ ok: boolean; status: string }>("/action-progress/", {
    method: "POST",
    body: JSON.stringify({ direct_address_id: directAddressId, status: "done" }),
  });
}

export function fetchProgressSummary() {
  return request<ProgressSummary>("/progress-summary/");
}

export function fetchJournal(directAddressId?: number) {
  const qs = directAddressId ? `?direct_address_id=${directAddressId}` : "";
  return request<JournalEntry[]>(`/journal/${qs}`);
}

export function createJournalEntry(data: { direct_address_id: number; prompt?: string; body: string }) {
  return request<JournalEntry>("/journal/", { method: "POST", body: JSON.stringify(data) });
}

export function updateJournalEntry(id: number, data: { direct_address_id: number; body: string }) {
  return request<JournalEntry>(`/journal/${id}/`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteJournalEntry(id: number) {
  return request<void>(`/journal/${id}/`, { method: "DELETE" });
}

export function fetchCourse() {
  return request<{ modules: CourseModule[] }>("/course/");
}

export function markLessonDone(lessonId: number) {
  return request<{ ok: boolean }>("/lesson-progress/", {
    method: "POST",
    body: JSON.stringify({ lesson_id: lessonId }),
  });
}

// ---- Auth / profile ----

export async function login(username: string, password: string) {
  const data = await request<{ access: string; refresh: string }>("/auth/token/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  storeSession(data.access, data.refresh, username);
}

export async function register(username: string, email: string, password: string) {
  await request<{ ok: boolean }>("/auth/register/", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
  await login(username, password);
}

export function fetchProfile() {
  return request<Profile>("/profile/");
}

export function updateProfile(data: Partial<Profile>) {
  return request<Profile>("/profile/", { method: "PUT", body: JSON.stringify(data) });
}
