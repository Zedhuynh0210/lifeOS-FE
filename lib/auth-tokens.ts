import { deleteCookie, getCookie, setCookie } from "@/lib/cookies";

const TOKEN_STORAGE_KEY = "token";
const REFRESH_TOKEN_STORAGE_KEY = "refreshToken";
const TOKEN_COOKIE_DAYS_KEY = "token_cookie_days";
const DEFAULT_COOKIE_DAYS = 7;

export interface ExtractedAuthTokens {
  token: string | null;
  refreshToken: string | null;
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function extractAuthTokens(payload: unknown): ExtractedAuthTokens {
  if (!payload || typeof payload !== "object") {
    return { token: null, refreshToken: null };
  }

  const root = payload as Record<string, unknown>;
  const nested =
    root.data && typeof root.data === "object"
      ? (root.data as Record<string, unknown>)
      : null;

  const token =
    readString(root.token) ??
    readString(root.accessToken) ??
    readString(nested?.token) ??
    readString(nested?.accessToken);

  const refreshToken =
    readString(root.refreshToken) ?? readString(nested?.refreshToken);

  return { token, refreshToken };
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return getCookie(TOKEN_STORAGE_KEY) || localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
}

export function getSavedTokenCookieDays(): number {
  if (typeof window === "undefined") return DEFAULT_COOKIE_DAYS;
  const raw = Number(localStorage.getItem(TOKEN_COOKIE_DAYS_KEY));
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_COOKIE_DAYS;
}

export function saveAuthTokens(
  token?: string | null,
  refreshToken?: string | null,
  cookieDays?: number
) {
  if (typeof window === "undefined") return;

  const days = cookieDays ?? getSavedTokenCookieDays();

  if (token) {
    setCookie(TOKEN_STORAGE_KEY, token, days);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(TOKEN_COOKIE_DAYS_KEY, String(days));
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }
}

export function clearAuthTokens() {
  deleteCookie(TOKEN_STORAGE_KEY);
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  localStorage.removeItem(TOKEN_COOKIE_DAYS_KEY);
}
