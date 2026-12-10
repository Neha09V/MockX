export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  credits: number;
}

const TOKEN_KEY = "MockX_token";
const USER_KEY = "MockX_user";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredUser>;
    if (!parsed.email) return null;
    return {
      id: parsed.id || "",
      name: parsed.name || parsed.email.split("@")[0],
      email: parsed.email,
      credits: typeof parsed.credits === "number" ? parsed.credits : 5,
    };
  } catch {
    return null;
  }
}

export function saveAuthSession(token: string, user: Partial<StoredUser>): void {
  const normalizedUser: StoredUser = {
    id: user.id || "",
    name: user.name || (user.email ? user.email.split("@")[0] : "Candidate"),
    email: user.email || "",
    credits: typeof user.credits === "number" ? user.credits : 5,
  };
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
  window.dispatchEvent(new Event("auth-change"));
}

export function updateStoredCredits(credits: number): void {
  const user = getStoredUser();
  if (!user) return;
  localStorage.setItem(USER_KEY, JSON.stringify({ ...user, credits }));
  window.dispatchEvent(new Event("auth-change"));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("auth-change"));
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && token) {
    clearAuthSession();
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data as T;
}