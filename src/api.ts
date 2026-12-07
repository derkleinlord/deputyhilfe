let token: string | null = null;

export function setToken(t: string | null) {
  token = t;
}

export function getToken(): string | null {
  return token;
}

async function request<T>(
  method: string,
  url: string,
  body?: unknown
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  let data: unknown;
  try {
    data = await res.json();
  } catch {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }

  if (!res.ok) {
    throw new Error((data as Record<string, unknown>)?.error as string || `HTTP ${res.status}`);
  }

  return data as T;
}

export const api = {
  get: <T>(url: string) => request<T>("GET", url),
  post: <T>(url: string, body?: unknown) => request<T>("POST", url, body),
  put: <T>(url: string, body?: unknown) => request<T>("PUT", url, body),
  delete: <T>(url: string) => request<T>("DELETE", url),
};

export interface LoginResponse {
  user: { id: number; username: string; role: string };
  token: string;
}

export async function loginApi(identifier: string, password: string): Promise<LoginResponse> {
  return api.post<LoginResponse>("/api/auth/login", { identifier, password });
}

export async function logoutApi(): Promise<void> {
  await api.post("/api/auth/logout");
}

export async function getMeApi(): Promise<{ user: { userId: number; username: string; role: string } }> {
  return api.get("/api/auth/me");
}

export async function proofreadApi(text: string): Promise<import("./types").ProofreadResponse> {
  return api.post("/api/ai/proofread", { text });
}

export async function aktenhilfeApi(messages: import("./types").ChatMessage[]): Promise<import("./types").AktenhilfeResponse> {
  return api.post("/api/ai/aktenhilfe", { messages });
}
