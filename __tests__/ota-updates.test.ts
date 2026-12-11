const mockCheckForUpdateAsync = jest.fn();
const mockFetchUpdateAsync = jest.fn();
const mockReloadAsync = jest.fn();

const mockExpoUpdates = {
  isEnabled: true,
  runtimeVersion: "1.0.0",
  channel: "main",
  updateId: "update-123",
  isEmbeddedLaunch: false,
  checkForUpdateAsync: (...args: unknown[]) => mockCheckForUpdateAsync(...args),
  fetchUpdateAsync: (...args: unknown[]) => mockFetchUpdateAsync(...args),
  reloadAsync: (...args: unknown[]) => mockReloadAsync(...args),
};

jest.mock("expo-updates", () => mockExpoUpdates);

import {
  checkAndFetchOtaUpdate,
  getOtaUpdateInfo,
  reloadWithOtaUpdate,
} from "@/lib/ota-updates";

describe("ota-updates", () => {
  const originalDev = (globalThis as { __DEV__?: boolean }).__DEV__;

  beforeEach(() => {
    jest.clearAllMocks();
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
    mockExpoUpdates.isEnabled = true;
    mockExpoUpdates.runtimeVersion = "1.0.0";
    mockExpoUpdates.channel = "main";
  });

  afterAll(() => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = originalDev;
  });

  it("returns unsupported in __DEV__ mode without calling native checkForUpdateAsync", async () => {
    (globalThis as { __DEV__?: boolean }).__DEV__ = true;

    const info = getOtaUpdateInfo();
    expect(info.isEnabled).toBe(false);

    const result = await checkAndFetchOtaUpdate();
    expect(result.status).toBe("unsupported");
    expect(mockCheckForUpdateAsync).not.toHaveBeenCalled();
  });

  it("returns unsupported when expo-updates is disabled in APK build", async () => {
    mockExpoUpdates.isEnabled = false;

    const result = await checkAndFetchOtaUpdate();
    expect(result.status).toBe("unsupported");
    expect(mockCheckForUpdateAsync).not.toHaveBeenCalled();
  });

  it("returns up-to-date when no newer OTA update is available", async () => {
    mockCheckForUpdateAsync.mockResolvedValue({ isAvailable: false });

    const result = await checkAndFetchOtaUpdate();
    expect(result.status).toBe("up-to-date");
    expect(mockFetchUpdateAsync).not.toHaveBeenCalled();
  });

  it("fetches update and returns downloaded when a new OTA bundle is available", async () => {
    mockCheckForUpdateAsync.mockResolvedValue({ isAvailable: true });
    mockFetchUpdateAsync.mockResolvedValue({ isNew: true });

    const result = await checkAndFetchOtaUpdate();
    expect(result.status).toBe("downloaded");
    expect(mockCheckForUpdateAsync).toHaveBeenCalledTimes(1);
    expect(mockFetchUpdateAsync).toHaveBeenCalledTimes(1);
  });

  it("returns error gracefully when network or EAS update check fails", async () => {
    mockCheckForUpdateAsync.mockRejectedValue(new Error("Network error"));

    const result = await checkAndFetchOtaUpdate();
    expect(result.status).toBe("error");
  });

  it("reloads app when reloadWithOtaUpdate is called on an OTA-enabled build", async () => {
    mockReloadAsync.mockResolvedValue(undefined);

    const reloaded = await reloadWithOtaUpdate();
    expect(reloaded).toBe(true);
    expect(mockReloadAsync).toHaveBeenCalledTimes(1);
  });
});

