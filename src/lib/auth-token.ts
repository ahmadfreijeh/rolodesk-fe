// The only place that touches localStorage for the sign-in token. Browser only.
const KEY = "rolodesk.token";

export function getToken(): string | null {
  return localStorage.getItem(KEY);
}

export function saveToken(token: string): void {
  localStorage.setItem(KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(KEY);
}
