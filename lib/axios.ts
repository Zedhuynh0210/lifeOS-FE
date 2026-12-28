import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import {
  clearAuthTokens,
  extractAuthTokens,
  getAccessToken,
  getRefreshToken,
  saveAuthTokens,
} from "@/lib/auth-tokens";
import {
  disconnectNotificationSocket,
  updateNotificationSocketToken,
} from "@/lib/socket";
import { upgradeModalStore } from "@/store/upgrade-modal-store";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL || "https://lifeos-be-mmx9.onrender.com/";
const normalizedBaseURL = baseURL.replace(/\/+$/, "");

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

const AUTH_ENDPOINTS = [
  "users/login",
  "users/register",
  "users/google-login",
  "users/verify-email",
  "users/refresh-token",
  "users/logout",
];

let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error || !token) {
      reject(error ?? new Error("Failed to refresh session"));
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  const normalized = url.replace(/^\/+/, "");
  return AUTH_ENDPOINTS.some((endpoint) => normalized.includes(endpoint));
}

function setAuthHeader(
  config: InternalAxiosRequestConfig,
  token: string
) {
  if (!config.headers) return;
  if (typeof config.headers.set === "function") {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.Authorization = `Bearer ${token}`;
  }
}

function handleRefreshFailure() {
  clearAuthTokens();
  disconnectNotificationSocket();

  if (typeof window !== "undefined") {
    const currentPath = window.location.pathname;
    if (
      currentPath !== "/login" &&
      currentPath !== "/register" &&
      currentPath !== "/verify"
    ) {
      window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`;
    }
  }
}

const apiClient: AxiosInstance = axios.create({
  baseURL,
  timeout: 60000, // Timeout 60s cho Render Free Tier cold start & upload
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export function getApiErrorCode(err: unknown): string | undefined {
  if (!axios.isAxiosError(err)) return undefined;
  return (err.response?.data as { code?: string } | undefined)?.code;
}

export function isOtpMaxAttemptsError(err: unknown): boolean {
  return getApiErrorCode(err) === "OTP_MAX_ATTEMPTS";
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong"
): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.code === "ECONNABORTED" || err.message?.includes("timeout")) {
      return "Request timed out. The server may be waking up, please try again.";
    }
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

// Request Interceptor: Tự động đính kèm Access Token trước khi gửi request
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = getAccessToken();
      if (token) {
        setAuthHeader(config, token);
      }
    }

    if (config.data instanceof FormData && config.headers) {
      if (typeof config.headers.delete === "function") {
        config.headers.delete("Content-Type");
      } else {
        delete config.headers["Content-Type"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Tự động refresh token khi gặp 401 (TOKEN_EXPIRED)
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const errorCode = (error.response?.data as { code?: string } | undefined)
      ?.code;

    const shouldRefresh =
      status === 401 &&
      errorCode === "TOKEN_EXPIRED" &&
      Boolean(originalRequest) &&
      !originalRequest?._retry &&
      !isAuthEndpoint(originalRequest?.url);

    if (shouldRefresh && originalRequest) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          setAuthHeader(originalRequest, newToken);
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const currentRefreshToken = getRefreshToken();
        const refreshResponse = await axios.post(
          `${normalizedBaseURL}/users/refresh-token`,
          currentRefreshToken ? { refreshToken: currentRefreshToken } : {},
          {
            withCredentials: true,
            timeout: 60000,
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          }
        );

        const { token: newToken, refreshToken: newRefreshToken } =
          extractAuthTokens(refreshResponse.data);

        if (!newToken) {
          throw new Error("Refresh token response did not include access token");
        }

        saveAuthTokens(newToken, newRefreshToken);
        updateNotificationSocketToken(newToken);

        processQueue(null, newToken);
        setAuthHeader(originalRequest, newToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        handleRefreshFailure();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response) {
      if (
        status === 403 &&
        (errorCode === "PLAN_LIMIT_REACHED" ||
          errorCode === "UPGRADE_REQUIRED")
      ) {
        const body = error.response.data as
          | {
              message?: string;
              requiredTier?: string;
              currentTier?: string;
              limit?: number;
              currentUsage?: number;
              data?: {
                requiredTier?: string;
                currentTier?: string;
                limit?: number;
                currentUsage?: number;
              };
            }
          | undefined;
        const meta = body?.data ?? body;
        upgradeModalStore.open({
          code: errorCode,
          message:
            body?.message ||
            (errorCode === "PLAN_LIMIT_REACHED"
              ? "You have reached the usage limit for your current plan."
              : "This feature requires a higher subscription plan."),
          requiredTier: meta?.requiredTier ?? null,
          currentTier: meta?.currentTier ?? null,
          limit: typeof meta?.limit === "number" ? meta.limit : null,
          currentUsage:
            typeof meta?.currentUsage === "number" ? meta.currentUsage : null,
        });
      } else if (status === 403) {
        console.error(
          "Forbidden! You do not have permission to access this resource."
        );
      } else if (status === 404) {
        console.error("Resource not found.");
      } else if (status === 500) {
        console.error("Internal Server Error. Please try again later.");
      }
    } else if (error.request) {
      if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
        console.error(
          "Request Timeout: The server took longer than expected to respond."
        );
      } else {
        console.error("Network Error: No response received from server.");
      }
    } else {
      console.error("Request configuration error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
