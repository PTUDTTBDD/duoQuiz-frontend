const mockGetAccessToken = jest.fn();
const mockGetRefreshToken = jest.fn();

jest.mock("@/lib/secure-storage", () => ({
  getAccessToken: () => mockGetAccessToken(),
  getRefreshToken: () => mockGetRefreshToken(),
  saveAuthTokens: jest.fn(),
  clearAuthTokens: jest.fn(),
}));

import { createSubject, deleteSubject, listSubjects } from "@/features/subjects/api/subjects.api";

describe("subjects.api", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetAccessToken.mockResolvedValue("valid-access");
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  it("lists and creates subjects using Bearer token", async () => {
    globalThis.fetch = jest.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === "POST") {
        return {
          ok: true,
          status: 201,
          json: async () => ({
            subject: {
              id: "sub-1",
              name: "Mạng máy tính",
              description: null,
              color: "#675ED0",
              createdAt: "2026-12-11T00:00:00.000Z",
              updatedAt: "2026-12-11T00:00:00.000Z",
            },
          }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ subjects: [] }),
      } as Response;
    }) as typeof fetch;

    const listRes = await listSubjects();
    expect(listRes.subjects).toEqual([]);

    const created = await createSubject({ name: "Mạng máy tính", color: "#675ED0" });
    expect(created.subject.name).toBe("Mạng máy tính");
  });

  it("preserves error details.documentCount on 409 SUBJECT_NOT_EMPTY", async () => {
    globalThis.fetch = jest.fn(async () => ({
      ok: false,
      status: 409,
      json: async () => ({
        error: {
          code: "SUBJECT_NOT_EMPTY",
          message: "Không thể xóa môn học khi vẫn còn tài liệu.",
          details: { documentCount: 3 },
        },
      }),
    })) as unknown as typeof fetch;

    await expect(deleteSubject("sub-1")).rejects.toMatchObject({
      status: 409,
      code: "SUBJECT_NOT_EMPTY",
      details: { documentCount: 3 },
    });
  });
});
