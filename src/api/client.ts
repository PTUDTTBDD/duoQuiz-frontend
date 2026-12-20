import { Platform } from "react-native";
import Constants from "expo-constants";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  saveAuthTokens,
} from "@/lib/secure-storage";
import { trackApiMetric } from "@/features/monitoring/firebase-monitoring.service";

const DEFAULT_TIMEOUT_MS = 12_000;

function extractLanHostFromExpo(): string | null {
  const candidates = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
    Constants.linkingUri,
  ];

  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const withoutScheme = raw.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "");
    const hostPort = withoutScheme.split("/")[0] ?? "";
    const host = hostPort.split(":")[0]?.trim();
    if (
      host &&
      host !== "localhost" &&
      host !== "127.0.0.1" &&
      !host.includes("exp.direct") &&
      !host.includes("ngrok") &&
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
    ) {
      return host;
    }
  }

  return null;
}

export function resolveApiBaseUrl(): string {
  const configured = (process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:4000/api/v1").trim();

  if (Platform.OS === "web" && configured.includes("10.0.2.2")) {
    return configured.replace("10.0.2.2", "localhost");
  }

  if (Platform.OS !== "web" && configured.includes("10.0.2.2")) {
    const lanHost = extractLanHostFromExpo();
    if (lanHost) {
      return configured.replace("10.0.2.2", lanHost);
    }
  }

  return configured;
}

const API_BASE_URL = resolveApiBaseUrl();

/**
 * Ghép baseUrl và path an toàn, tự chuẩn hóa dấu `/` và chống lặp tiền tố `/api/v1/api/v1`.
 */
export function buildApiUrl(baseUrl: string, path: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  let normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (normalizedBase.endsWith("/api/v1") && /^\/api\/v1(\/|\?|$)/.test(normalizedPath)) {
    normalizedPath = normalizedPath.slice("/api/v1".length) || "/";
  }
  return `${normalizedBase}${normalizedPath}`;
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, unknown> = {}
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions extends RequestInit {
  skipAuth?: boolean;
  skipAuthRefresh?: boolean;
  timeoutMs?: number;
}

type SessionExpiredListener = () => void;

let sessionExpiredListener: SessionExpiredListener | null = null;
let activeRefreshPromise: Promise<string | null> | null = null;

export function setSessionExpiredListener(listener: SessionExpiredListener | null): void {
  sessionExpiredListener = listener;
}

export function resetRefreshLockForTests(): void {
  activeRefreshPromise = null;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    const isAbort = error instanceof Error && error.name === "AbortError";
    const devHint =
      typeof __DEV__ !== "undefined" && __DEV__
        ? ` (Đang gọi: ${API_BASE_URL})`
        : "";
    if (isAbort) {
      throw new ApiClientError(
        0,
        "NETWORK_TIMEOUT",
        `Quá thời gian kết nối máy chủ. Kiểm tra Wi-Fi/Firewall cổng 4000 và EXPO_PUBLIC_API_URL.${devHint}`
      );
    }
    throw new ApiClientError(
      0,
      "NETWORK_ERROR",
      `Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.${devHint}`
    );
  } finally {
    clearTimeout(timer);
  }
}

async function performSingleFlightRefresh(): Promise<string | null> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      await clearAuthTokens();
      sessionExpiredListener?.();
      return null;
    }

    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        await clearAuthTokens();
        sessionExpiredListener?.();
        return null;
      }

      const data = (await response.json()) as {
        accessToken?: string;
        refreshToken?: string;
      };

      if (!data.accessToken || !data.refreshToken) {
        await clearAuthTokens();
        sessionExpiredListener?.();
        return null;
      }

      await saveAuthTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  const payload = (await response.json().catch(() => null)) as {
    error?: { code?: string; message?: string; details?: Record<string, unknown> };
  } | null;

  return new ApiClientError(
    response.status,
    payload?.error?.code ?? "API_ERROR",
    payload?.error?.message ?? "Yêu cầu thất bại. Vui lòng thử lại.",
    payload?.error?.details ?? {}
  );
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { skipAuth = false, skipAuthRefresh = false, timeoutMs = DEFAULT_TIMEOUT_MS, ...init } =
    options;

  const execute = async (overrideToken?: string | null): Promise<Response> => {
    const token = skipAuth
      ? null
      : overrideToken !== undefined
        ? overrideToken
        : await getAccessToken();
    const headers = new Headers(init.headers);
    if (API_BASE_URL.includes("ngrok")) {
      headers.set("ngrok-skip-browser-warning", "true");
    }
    if (!headers.has("content-type") && init.body) {
      headers.set("content-type", "application/json");
    }
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    } else {
      headers.delete("authorization");
    }
    return fetchWithTimeout(buildApiUrl(API_BASE_URL, path), { ...init, headers }, timeoutMs);
  };

  const startedAt = Date.now();
  const method = (init.method ?? "GET").toUpperCase();

  let response: Response;
  try {
    response = await execute();

    if (response.status === 401 && !skipAuth && !skipAuthRefresh) {
      const nextAccessToken = await performSingleFlightRefresh();
      if (nextAccessToken) {
        response = await execute(nextAccessToken);
      }
    }
  } catch (error) {
    if (error instanceof ApiClientError) {
      void trackApiMetric({
        path,
        method,
        status: error.status,
        durationMs: Date.now() - startedAt,
        ok: false,
        errorCode: error.code,
      });
    }
    throw error;
  }

  const durationMs = Date.now() - startedAt;

  if (!response.ok) {
    const apiError = await parseErrorResponse(response);
    void trackApiMetric({
      path,
      method,
      status: apiError.status,
      durationMs,
      ok: false,
      errorCode: apiError.code,
    });
    throw apiError;
  }

  void trackApiMetric({
    path,
    method,
    status: response.status,
    durationMs,
    ok: true,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
