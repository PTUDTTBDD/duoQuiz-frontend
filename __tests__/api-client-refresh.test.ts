const mockGetAccessToken = jest.fn();
const mockGetRefreshToken = jest.fn();
const mockSaveAuthTokens = jest.fn();
const mockClearAuthTokens = jest.fn();

jest.mock("@/lib/secure-storage", () => ({
  getAccessToken: () => mockGetAccessToken(),
  getRefreshToken: () => mockGetRefreshToken(),
  saveAuthTokens: (...args: unknown[]) => mockSaveAuthTokens(...args),
  clearAuthTokens: () => mockClearAuthTokens(),
}));

import {
  apiRequest,
  resetRefreshLockForTests,
  setSessionExpiredListener,
} from "@/api/client";

describe("apiRequest 401 single-flight refresh lock", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    resetRefreshLockForTests();
    setSessionExpiredListener(null);
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("refreshes token once for concurrent 401 requests and retries both with new access token", async () => {
    mockGetAccessToken.mockResolvedValue("expired-access");
    mockGetRefreshToken.mockResolvedValue("old-refresh");
    mockSaveAuthTokens.mockResolvedValue(undefined);

    let refreshCallCount = 0;

    globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/auth/refresh")) {
        refreshCallCount++;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            accessToken: "fresh-access",
            refreshToken: "fresh-refresh",
          }),
        } as Response;
      }

      const headers = new Headers(init?.headers);
      if (headers.get("authorization") === "Bearer fresh-access") {
        return {
          ok: true,
          status: 200,
          json: async () => ({ ok: true, path: url }),
        } as Response;
      }

      return {
        ok: false,
        status: 401,
        json: async () => ({ error: { code: "UNAUTHORIZED", message: "Token hết hạn." } }),
      } as Response;
    }) as typeof fetch;

    const [r1, r2] = await Promise.all([
      apiRequest<{ ok: boolean }>("/subjects"),
      apiRequest<{ ok: boolean }>("/users/me"),
    ]);

    expect(refreshCallCount).toBe(1);
    expect(mockSaveAuthTokens).toHaveBeenCalledWith("fresh-access", "fresh-refresh");
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
  });

  it("clears tokens and triggers sessionExpiredListener when refresh fails", async () => {
    mockGetAccessToken.mockResolvedValue("expired-access");
    mockGetRefreshToken.mockResolvedValue("revoked-refresh");
    mockClearAuthTokens.mockResolvedValue(undefined);

    const onExpired = jest.fn();
    setSessionExpiredListener(onExpired);

    globalThis.fetch = jest.fn(async () => ({
      ok: false,
      status: 401,
      json: async () => ({
        error: { code: "INVALID_REFRESH_TOKEN", message: "Refresh token đã bị thu hồi." },
      }),
    })) as unknown as typeof fetch;

    await expect(apiRequest("/subjects")).rejects.toMatchObject({
      status: 401,
    });

    expect(mockClearAuthTokens).toHaveBeenCalled();
    expect(onExpired).toHaveBeenCalledTimes(1);
  });
});
