import {
  __resetMonitoringStateForTests,
  __setMonitoringAdaptersForTests,
  classifyLatencyBucket,
  initializeMonitoring,
  normalizeApiEndpoint,
  normalizeScreenName,
  recordNonFatalError,
  sanitizeAnalyticsParams,
  setMonitoringUser,
  SLOW_API_THRESHOLD_MS,
  trackApiMetric,
  trackEvent,
  trackScreenView,
  type AnalyticsAdapter,
  type CrashlyticsAdapter,
} from "@/features/monitoring/firebase-monitoring.service";

function createMockAdapters(): {
  analytics: jest.Mocked<AnalyticsAdapter>;
  crashlytics: jest.Mocked<CrashlyticsAdapter>;
} {
  return {
    analytics: {
      setCollectionEnabled: jest.fn(),
      setUserId: jest.fn(),
      logScreenView: jest.fn(),
      logEvent: jest.fn(),
    },
    crashlytics: {
      setCollectionEnabled: jest.fn(),
      setUserId: jest.fn(),
      log: jest.fn(),
      setAttributes: jest.fn(),
      recordError: jest.fn(),
    },
  };
}

describe("firebase-monitoring.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    __resetMonitoringStateForTests();
  });

  describe("pure normalization & privacy helpers", () => {
    it("normalizes Expo Router pathnames and strips route groups & UUIDs", () => {
      expect(normalizeScreenName("/")).toBe("root");
      expect(normalizeScreenName("/(tabs)/home")).toBe("home");
      expect(normalizeScreenName("/(auth)/sign-in")).toBe("sign_in");
      expect(
        normalizeScreenName("/subjects/550e8400-e29b-41d4-a716-446655440000")
      ).toBe("subjects_id");
      expect(
        normalizeScreenName(
          "/quizzes/550e8400-e29b-41d4-a716-446655440000/session?attemptId=123"
        )
      ).toBe("quizzes_id_session");
      expect(normalizeScreenName("/documents/98765/viewer")).toBe("documents_id_viewer");
      expect(normalizeScreenName("/quizzes/[quizId]/result")).toBe("quizzes_id_result");
    });

    it("normalizes API endpoints and redacts dynamic entity IDs", () => {
      expect(normalizeApiEndpoint("/subjects")).toBe("/subjects");
      expect(
        normalizeApiEndpoint(
          "/api/v1/quizzes/550e8400-e29b-41d4-a716-446655440000/attempts?mode=IMMEDIATE"
        )
      ).toBe("/quizzes/:id/attempts");
      expect(normalizeApiEndpoint("/documents/42/pages/10")).toBe("/documents/:id/pages/:id");
    });

    it("classifies API latency into expected buckets", () => {
      expect(classifyLatencyBucket(120)).toBe("fast");
      expect(classifyLatencyBucket(950)).toBe("normal");
      expect(classifyLatencyBucket(2200)).toBe("slow");
      expect(classifyLatencyBucket(4800)).toBe("very_slow");
    });

    it("strips PII keys, normalizes types, and enforces GA4 limits", () => {
      const sanitized = sanitizeAnalyticsParams({
        email: "student@hcmut.edu.vn",
        password: "secret",
        fullName: "Nguyen Van A",
        fileName: "slide_bao_mat.pdf",
        questionText: "Câu hỏi nhạy cảm?",
        note: "ghi chú cá nhân",
        accessToken: "jwt-token",
        method: "google",
        cache_hit: true,
        timer_enabled: false,
        question_count: 10,
        invalidNumber: Number.NaN,
        emptyString: "   ",
        longText: "x".repeat(140),
        nestedObj: { unsafe: true },
      });

      expect(sanitized).toEqual({
        method: "google",
        cache_hit: 1,
        timer_enabled: 0,
        question_count: 10,
        longtext: "x".repeat(100),
      });
      expect(sanitized).not.toHaveProperty("email");
      expect(sanitized).not.toHaveProperty("password");
      expect(sanitized).not.toHaveProperty("fullname");
      expect(sanitized).not.toHaveProperty("filename");
      expect(sanitized).not.toHaveProperty("note");
    });
  });

  describe("runtime tracking with Firebase adapters", () => {
    it("initializes collection, sets anonymized user ID, and tracks deduplicated screen views", async () => {
      const { analytics, crashlytics } = createMockAdapters();
      __setMonitoringAdaptersForTests({ analytics, crashlytics });

      await initializeMonitoring();
      await initializeMonitoring(); // idempotent
      expect(analytics.setCollectionEnabled).toHaveBeenCalledTimes(1);
      expect(crashlytics.setCollectionEnabled).toHaveBeenCalledTimes(1);

      await setMonitoringUser("user-uuid-123");
      await setMonitoringUser("user-uuid-123"); // deduplicated
      expect(analytics.setUserId).toHaveBeenCalledTimes(1);
      expect(analytics.setUserId).toHaveBeenCalledWith("user-uuid-123");
      expect(crashlytics.setUserId).toHaveBeenCalledWith("user-uuid-123");

      await setMonitoringUser(null);
      expect(analytics.setUserId).toHaveBeenLastCalledWith(null);
      expect(crashlytics.setUserId).toHaveBeenLastCalledWith("");

      await trackScreenView("/(tabs)/home");
      await trackScreenView("/(tabs)/home?refresh=1"); // same normalized screen
      expect(analytics.logScreenView).toHaveBeenCalledTimes(1);
      expect(analytics.logScreenView).toHaveBeenCalledWith("home", "home");
      expect(crashlytics.log).toHaveBeenCalledWith("screen:home");
    });

    it("logs custom events with sanitized parameters", async () => {
      const { analytics, crashlytics } = createMockAdapters();
      __setMonitoringAdaptersForTests({ analytics, crashlytics });

      await trackEvent("quiz_generated", {
        question_count: 10,
        difficulty: "mixed",
        cache_hit: false,
        email: "must-be-dropped@example.com",
      });

      expect(analytics.logEvent).toHaveBeenCalledWith("quiz_generated", {
        question_count: 10,
        difficulty: "mixed",
        cache_hit: 0,
      });
      expect(crashlytics.log).toHaveBeenCalledWith("event:quiz_generated");
    });

    it("tracks slow API requests and only escalates 5xx/network failures to Crashlytics", async () => {
      const { analytics, crashlytics } = createMockAdapters();
      __setMonitoringAdaptersForTests({ analytics, crashlytics });

      // Fast 200 OK -> silent (no event spam)
      await trackApiMetric({
        path: "/subjects",
        method: "GET",
        status: 200,
        durationMs: 180,
        ok: true,
      });
      expect(analytics.logEvent).not.toHaveBeenCalled();
      expect(crashlytics.recordError).not.toHaveBeenCalled();

      // Slow 200 OK -> api_request_slow only
      await trackApiMetric({
        path: "/quizzes/generate",
        method: "POST",
        status: 200,
        durationMs: SLOW_API_THRESHOLD_MS + 400,
        ok: true,
      });
      expect(analytics.logEvent).toHaveBeenCalledWith(
        "api_request_slow",
        expect.objectContaining({
          endpoint: "/quizzes/generate",
          method: "POST",
          status_code: 200,
          latency_bucket: "slow",
        })
      );
      expect(crashlytics.recordError).not.toHaveBeenCalled();

      // Expected 401 client error -> analytics only, not Crashlytics
      await trackApiMetric({
        path: "/auth/login",
        method: "POST",
        status: 401,
        durationMs: 210,
        ok: false,
        errorCode: "INVALID_CREDENTIALS",
      });
      expect(analytics.logEvent).toHaveBeenLastCalledWith(
        "api_request_failed",
        expect.objectContaining({
          endpoint: "/auth/login",
          status_code: 401,
          error_code: "INVALID_CREDENTIALS",
        })
      );
      expect(crashlytics.recordError).not.toHaveBeenCalled();

      // 500 server error -> analytics + Crashlytics non-fatal
      await trackApiMetric({
        path: "/documents/550e8400-e29b-41d4-a716-446655440000/status",
        method: "GET",
        status: 500,
        durationMs: 3200,
        ok: false,
        errorCode: "INTERNAL_ERROR",
      });
      expect(crashlytics.setAttributes).toHaveBeenCalledWith(
        expect.objectContaining({
          context: "api_request_failure",
          endpoint: "/documents/:id/status",
          status_code: "500",
          error_code: "INTERNAL_ERROR",
        })
      );
      expect(crashlytics.recordError).toHaveBeenCalledTimes(1);

      // Network timeout (status 0) -> analytics + Crashlytics non-fatal
      await trackApiMetric({
        path: "/reviews/due",
        method: "GET",
        status: 0,
        durationMs: 12000,
        ok: false,
        errorCode: "NETWORK_TIMEOUT",
      });
      expect(crashlytics.recordError).toHaveBeenCalledTimes(2);
    });

    it("falls back safely as no-op when native Firebase adapters are absent", async () => {
      __setMonitoringAdaptersForTests({ analytics: null, crashlytics: null });

      await expect(initializeMonitoring()).resolves.toBeUndefined();
      await expect(setMonitoringUser("user-1")).resolves.toBeUndefined();
      await expect(trackScreenView("/(tabs)/home")).resolves.toBeUndefined();
      await expect(trackEvent("auth_login", { method: "email" })).resolves.toBeUndefined();
      await expect(
        recordNonFatalError(new Error("boom"), "test_context")
      ).resolves.toBeUndefined();
    });
  });
});

