import { Platform } from "react-native";

export type MonitoringEventName =
  | "auth_login"
  | "auth_signup"
  | "auth_logout"
  | "subject_created"
  | "pdf_upload_completed"
  | "pdf_upload_failed"
  | "quiz_generated"
  | "quiz_generation_failed"
  | "quiz_completed"
  | "source_slide_opened"
  | "review_session_completed"
  | "reminder_updated"
  | "question_flagged"
  | "api_request_failed"
  | "api_request_slow"
  | "app_render_error";

export interface ApiMetricPayload {
  path: string;
  method: string;
  status: number;
  durationMs: number;
  ok: boolean;
  errorCode?: string;
}

export interface AnalyticsAdapter {
  setCollectionEnabled: (enabled: boolean) => Promise<void> | void;
  setUserId: (userId: string | null) => Promise<void> | void;
  logScreenView: (screenName: string, screenClass: string) => Promise<void> | void;
  logEvent: (name: string, params?: Record<string, string | number>) => Promise<void> | void;
}

export interface CrashlyticsAdapter {
  setCollectionEnabled: (enabled: boolean) => Promise<void> | void;
  setUserId: (userId: string) => Promise<void> | void;
  log: (message: string) => void;
  setAttributes: (attributes: Record<string, string>) => Promise<void> | void;
  recordError: (error: Error, jsErrorName?: string) => void;
}

export const SLOW_API_THRESHOLD_MS = 2_500;

const MAX_PARAM_COUNT = 25;
const MAX_KEY_LENGTH = 40;
const MAX_STRING_VALUE_LENGTH = 100;

const UUID_SEGMENT_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NUMERIC_SEGMENT_REGEX = /^\d+$/;
const LONG_OPAQUE_ID_REGEX = /^[a-z0-9_-]{20,}$/i;

// Bảo vệ quyền riêng tư (Mục 4.5): tuyệt đối không gửi PII hoặc nội dung người dùng lên Firebase
const FORBIDDEN_PII_KEY_REGEX =
  /(email|password|passwd|token|secret|authorization|cookie|full_?name|display_?name|user_?name|file_?name|prompt_?text|question_?text|answer_?text|note)/i;

let cachedAnalyticsAdapter: AnalyticsAdapter | null | undefined;
let cachedCrashlyticsAdapter: CrashlyticsAdapter | null | undefined;
let initialized = false;
let lastTrackedScreen: string | null = null;
let lastTrackedUserId: string | null | undefined;

function isDynamicIdSegment(segment: string): boolean {
  return (
    UUID_SEGMENT_REGEX.test(segment) ||
    NUMERIC_SEGMENT_REGEX.test(segment) ||
    LONG_OPAQUE_ID_REGEX.test(segment)
  );
}

/**
 * Chuẩn hóa Expo Router pathname thành tên màn hình ổn định cho GA4/Firebase Analytics.
 * Loại bỏ route group `(tabs)`, `(auth)` và ẩn toàn bộ UUID/ID động.
 */
export function normalizeScreenName(pathname: string): string {
  const withoutQuery = pathname.split("?")[0]?.split("#")[0]?.trim() ?? "";
  const rawSegments = withoutQuery
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && !/^\(.+\)$/.test(segment));

  if (rawSegments.length === 0) {
    return "root";
  }

  const normalized = rawSegments
    .map((segment) => {
      if (isDynamicIdSegment(segment) || /^\[.+\]$/.test(segment)) {
        return "id";
      }
      return segment
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
    })
    .filter(Boolean)
    .join("_");

  return (normalized || "root").slice(0, MAX_STRING_VALUE_LENGTH);
}

/**
 * Chuẩn hóa API path thành mẫu endpoint (ẩn UUID/ID) nhằm tránh bùng nổ cardinality trên GA4.
 */
export function normalizeApiEndpoint(path: string): string {
  const withoutQuery = path.split("?")[0]?.split("#")[0]?.trim() ?? "/";
  const strippedPrefix = withoutQuery.replace(/^\/api\/v1(?=\/|$)/, "") || "/";
  const segments = strippedPrefix
    .split("/")
    .filter(Boolean)
    .map((segment) => (isDynamicIdSegment(segment) ? ":id" : segment));

  const endpoint = `/${segments.join("/")}`;
  return endpoint.slice(0, MAX_STRING_VALUE_LENGTH);
}

export function classifyLatencyBucket(
  durationMs: number
): "fast" | "normal" | "slow" | "very_slow" {
  if (durationMs < 500) return "fast";
  if (durationMs < 1_500) return "normal";
  if (durationMs < 3_000) return "slow";
  return "very_slow";
}

/**
 * Làm sạch tham số sự kiện theo chuẩn Firebase Analytics (GA4) và chặn khóa chứa PII.
 */
export function sanitizeAnalyticsParams(
  params?: Record<string, unknown>
): Record<string, string | number> {
  if (!params) return {};
  const cleaned: Record<string, string | number> = {};
  let count = 0;

  for (const [rawKey, rawValue] of Object.entries(params)) {
    if (count >= MAX_PARAM_COUNT) break;
    if (rawValue === undefined || rawValue === null) continue;
    if (FORBIDDEN_PII_KEY_REGEX.test(rawKey)) continue;

    const key = rawKey
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .replace(/^[^a-z]+/, "")
      .slice(0, MAX_KEY_LENGTH);

    if (!key) continue;

    if (typeof rawValue === "boolean") {
      cleaned[key] = rawValue ? 1 : 0;
      count++;
      continue;
    }

    if (typeof rawValue === "number") {
      if (Number.isFinite(rawValue)) {
        cleaned[key] = Math.round(rawValue * 100) / 100;
        count++;
      }
      continue;
    }

    if (typeof rawValue === "string") {
      const trimmed = rawValue.trim();
      if (trimmed.length > 0) {
        cleaned[key] = trimmed.slice(0, MAX_STRING_VALUE_LENGTH);
        count++;
      }
    }
  }

  return cleaned;
}

function sanitizeCrashAttributes(
  attributes?: Record<string, string | number | boolean | undefined>
): Record<string, string> {
  if (!attributes) return {};
  const cleaned: Record<string, string> = {};
  for (const [rawKey, rawValue] of Object.entries(attributes)) {
    if (rawValue === undefined) continue;
    if (FORBIDDEN_PII_KEY_REGEX.test(rawKey)) continue;
    const key = rawKey
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .slice(0, MAX_KEY_LENGTH);
    if (!key) continue;
    cleaned[key] = String(rawValue).slice(0, MAX_STRING_VALUE_LENGTH);
  }
  return cleaned;
}

function loadNativeAnalyticsAdapter(): AnalyticsAdapter | null {
  if (cachedAnalyticsAdapter !== undefined) {
    return cachedAnalyticsAdapter;
  }
  if (Platform.OS === "web") {
    cachedAnalyticsAdapter = null;
    return null;
  }

  try {
    const analyticsMod = require("@react-native-firebase/analytics") as {
      getAnalytics?: () => unknown;
      setAnalyticsCollectionEnabled?: (instance: unknown, enabled: boolean) => Promise<void>;
      setUserId?: (instance: unknown, userId: string | null) => Promise<void>;
      logScreenView?: (
        instance: unknown,
        params: { screen_name: string; screen_class: string }
      ) => Promise<void>;
      logEvent?: (
        instance: unknown,
        name: string,
        params?: Record<string, string | number>
      ) => Promise<void> | void;
    };

    if (typeof analyticsMod.getAnalytics !== "function") {
      cachedAnalyticsAdapter = null;
      return null;
    }

    const instance = analyticsMod.getAnalytics();
    cachedAnalyticsAdapter = {
      setCollectionEnabled: (enabled) =>
        analyticsMod.setAnalyticsCollectionEnabled?.(instance, enabled),
      setUserId: (userId) => analyticsMod.setUserId?.(instance, userId),
      logScreenView: (screenName, screenClass) =>
        analyticsMod.logScreenView?.(instance, {
          screen_name: screenName,
          screen_class: screenClass,
        }),
      logEvent: (name, params) => analyticsMod.logEvent?.(instance, name, params),
    };
    return cachedAnalyticsAdapter;
  } catch {
    // Trong Expo Go, Jest hoặc môi trường chưa link native Firebase: fallback no-op an toàn.
    cachedAnalyticsAdapter = null;
    return null;
  }
}

function loadNativeCrashlyticsAdapter(): CrashlyticsAdapter | null {
  if (cachedCrashlyticsAdapter !== undefined) {
    return cachedCrashlyticsAdapter;
  }
  if (Platform.OS === "web") {
    cachedCrashlyticsAdapter = null;
    return null;
  }

  try {
    const crashlyticsMod = require("@react-native-firebase/crashlytics") as {
      getCrashlytics?: () => unknown;
      setCrashlyticsCollectionEnabled?: (instance: unknown, enabled: boolean) => Promise<void>;
      setUserId?: (instance: unknown, userId: string) => Promise<void>;
      log?: (instance: unknown, message: string) => void;
      setAttributes?: (
        instance: unknown,
        attributes: Record<string, string>
      ) => Promise<void>;
      recordError?: (instance: unknown, error: Error, jsErrorName?: string) => void;
    };

    if (typeof crashlyticsMod.getCrashlytics !== "function") {
      cachedCrashlyticsAdapter = null;
      return null;
    }

    const instance = crashlyticsMod.getCrashlytics();
    cachedCrashlyticsAdapter = {
      setCollectionEnabled: (enabled) =>
        crashlyticsMod.setCrashlyticsCollectionEnabled?.(instance, enabled),
      setUserId: (userId) => crashlyticsMod.setUserId?.(instance, userId),
      log: (message) => crashlyticsMod.log?.(instance, message),
      setAttributes: (attributes) => crashlyticsMod.setAttributes?.(instance, attributes),
      recordError: (error, jsErrorName) =>
        crashlyticsMod.recordError?.(instance, error, jsErrorName),
    };
    return cachedCrashlyticsAdapter;
  } catch {
    cachedCrashlyticsAdapter = null;
    return null;
  }
}

function toSafeError(error: unknown, fallbackContext: string): Error {
  if (error instanceof Error) {
    return error;
  }
  if (typeof error === "string" && error.trim().length > 0) {
    return new Error(error.trim());
  }
  return new Error(`Unexpected error in ${fallbackContext}`);
}

export async function initializeMonitoring(): Promise<void> {
  if (initialized) return;
  initialized = true;

  const analytics = loadNativeAnalyticsAdapter();
  const crashlytics = loadNativeCrashlyticsAdapter();

  try {
    await analytics?.setCollectionEnabled(true);
  } catch {
    // Không chặn luồng chính nếu thiết bị tắt Google Play Services
  }

  try {
    await crashlytics?.setCollectionEnabled(true);
    crashlytics?.log("app_monitoring_initialized");
  } catch {
    // No-op an toàn
  }
}

/**
 * Gắn mã định danh ẩn danh (internal UUID) — tuyệt đối không gắn email hay họ tên.
 */
export async function setMonitoringUser(userId: string | null): Promise<void> {
  const normalizedId = userId?.trim() || null;
  if (lastTrackedUserId === normalizedId) return;
  lastTrackedUserId = normalizedId;

  const analytics = loadNativeAnalyticsAdapter();
  const crashlytics = loadNativeCrashlyticsAdapter();

  try {
    await analytics?.setUserId(normalizedId);
  } catch {
    // No-op
  }

  try {
    await crashlytics?.setUserId(normalizedId ?? "");
  } catch {
    // No-op
  }
}

export async function trackScreenView(pathname: string): Promise<void> {
  const screenName = normalizeScreenName(pathname);
  if (screenName === lastTrackedScreen) return;
  lastTrackedScreen = screenName;

  const analytics = loadNativeAnalyticsAdapter();
  const crashlytics = loadNativeCrashlyticsAdapter();

  try {
    await analytics?.logScreenView(screenName, screenName);
  } catch {
    // No-op
  }

  try {
    crashlytics?.log(`screen:${screenName}`);
  } catch {
    // No-op
  }
}

export async function trackEvent(
  name: MonitoringEventName,
  params?: Record<string, unknown>
): Promise<void> {
  const sanitized = sanitizeAnalyticsParams(params);
  const analytics = loadNativeAnalyticsAdapter();
  const crashlytics = loadNativeCrashlyticsAdapter();

  try {
    await analytics?.logEvent(
      name,
      Object.keys(sanitized).length > 0 ? sanitized : undefined
    );
  } catch {
    // No-op
  }

  try {
    crashlytics?.log(`event:${name}`);
  } catch {
    // No-op
  }
}

export async function recordNonFatalError(
  error: unknown,
  context: string,
  attributes?: Record<string, string | number | boolean | undefined>
): Promise<void> {
  const crashlytics = loadNativeCrashlyticsAdapter();
  if (!crashlytics) return;

  const safeError = toSafeError(error, context);
  const safeAttributes = sanitizeCrashAttributes({
    context,
    ...attributes,
  });

  try {
    if (Object.keys(safeAttributes).length > 0) {
      await crashlytics.setAttributes(safeAttributes);
    }
    crashlytics.log(`non_fatal:${context}:${safeError.name}`);
    crashlytics.recordError(safeError, context);
  } catch {
    // No-op
  }
}

/**
 * Ghi nhận độ trễ / lỗi kỹ thuật cho tầng API client (Mục 4.3: thời gian phản hồi & độ ổn định).
 */
export async function trackApiMetric(metric: ApiMetricPayload): Promise<void> {
  const endpoint = normalizeApiEndpoint(metric.path);
  const method = (metric.method || "GET").toUpperCase();
  const durationMs = Math.max(0, Math.round(metric.durationMs));
  const latencyBucket = classifyLatencyBucket(durationMs);

  if (!metric.ok) {
    const errorCode = metric.errorCode || `HTTP_${metric.status}`;
    await trackEvent("api_request_failed", {
      endpoint,
      method,
      status_code: metric.status,
      error_code: errorCode,
      duration_ms: durationMs,
      latency_bucket: latencyBucket,
    });

    // Ghi nhận lỗi non-fatal lên Crashlytics khi gặp lỗi mạng (status=0) hoặc lỗi máy chủ (5xx)
    if (metric.status === 0 || metric.status >= 500) {
      await recordNonFatalError(
        new Error(`API ${method} ${endpoint} failed (${metric.status} ${errorCode})`),
        "api_request_failure",
        {
          endpoint,
          method,
          status_code: metric.status,
          error_code: errorCode,
          duration_ms: durationMs,
        }
      );
    }
    return;
  }

  if (durationMs >= SLOW_API_THRESHOLD_MS) {
    await trackEvent("api_request_slow", {
      endpoint,
      method,
      status_code: metric.status,
      duration_ms: durationMs,
      latency_bucket: latencyBucket,
    });
  }
}

export function __setMonitoringAdaptersForTests(adapters: {
  analytics?: AnalyticsAdapter | null;
  crashlytics?: CrashlyticsAdapter | null;
}): void {
  cachedAnalyticsAdapter = adapters.analytics ?? null;
  cachedCrashlyticsAdapter = adapters.crashlytics ?? null;
}

export function __resetMonitoringStateForTests(): void {
  cachedAnalyticsAdapter = undefined;
  cachedCrashlyticsAdapter = undefined;
  initialized = false;
  lastTrackedScreen = null;
  lastTrackedUserId = undefined;
}
