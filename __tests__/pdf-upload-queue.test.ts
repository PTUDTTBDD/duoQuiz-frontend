import {
  runSequentialPdfUploadQueue,
  UploadCancelledError,
  type SelectedPdfAsset,
  type UploadQueueItemState,
} from "@/features/documents/services/pdf-upload.service";
import type { DocumentItem } from "@/features/documents/api/documents.api";

function makeDoc(id: string, filename: string, status: DocumentItem["status"]): DocumentItem {
  return {
    id,
    subjectId: "subj-1",
    originalFilename: filename,
    sizeBytes: 2048,
    status,
    pageCount: null,
    skippedPages: [],
    error: null,
    createdAt: "2026-12-12T00:00:00.000Z",
    processedAt: null,
  };
}

function makeAsset(localId: string, name: string, size = 2048): SelectedPdfAsset {
  return {
    localId,
    name,
    uri: `file:///tmp/${name}`,
    size,
    mimeType: "application/pdf",
  };
}

describe("pdf-upload.service sequential queue", () => {
  it("uploads multiple valid PDFs sequentially and reports progress updates", async () => {
    const order: string[] = [];
    const updates: Array<{ id: string; status?: UploadQueueItemState["status"] }> = [];

    const createDocumentFn = jest.fn(async ({ originalFilename }: { originalFilename: string }) => {
      order.push(`create:${originalFilename}`);
      const id = `doc-${originalFilename}`;
      return {
        document: makeDoc(id, originalFilename, "UPLOADED"),
        uploadUrl: `https://r2.example.com/${id}`,
        uploadMethod: "PUT",
        uploadHeaders: { "Content-Type": "application/pdf" },
        uploadExpiresInSeconds: 300,
      };
    });

    const uploadBinaryFn = jest.fn(({ uploadUrl, onProgress }) => {
      order.push(`upload:${uploadUrl}`);
      return {
        promise: Promise.resolve().then(() => {
          onProgress?.(50);
          onProgress?.(100);
        }),
        cancel: async () => undefined,
      };
    });

    const processDocumentFn = jest.fn(async (docId: string) => {
      order.push(`process:${docId}`);
      return {
        document: makeDoc(docId, docId, "QUEUED"),
        queued: true,
      };
    });

    const { promise } = runSequentialPdfUploadQueue(
      "subj-1",
      [makeAsset("1", "chap1.pdf"), makeAsset("2", "chap2.pdf")],
      (localId, patch) => updates.push({ id: localId, status: patch.status }),
      {
        createDocumentFn,
        uploadBinaryFn,
        processDocumentFn,
        verifyMagicBytesFn: async () => ({ ok: true }),
      }
    );

    const results = await promise;
    expect(results.map((r) => r.status)).toEqual(["queued", "queued"]);
    expect(order).toEqual([
      "create:chap1.pdf",
      "upload:https://r2.example.com/doc-chap1.pdf",
      "process:doc-chap1.pdf",
      "create:chap2.pdf",
      "upload:https://r2.example.com/doc-chap2.pdf",
      "process:doc-chap2.pdf",
    ]);
    expect(updates.some((u) => u.id === "1" && u.status === "uploading")).toBe(true);
  });

  it("isolates a failed PDF (bad magic bytes) without blocking the next valid PDF", async () => {
    const createDocumentFn = jest.fn(async ({ originalFilename }: { originalFilename: string }) => ({
      document: makeDoc("doc-2", originalFilename, "UPLOADED"),
      uploadUrl: "https://r2.example.com/doc-2",
      uploadMethod: "PUT",
      uploadHeaders: { "Content-Type": "application/pdf" },
      uploadExpiresInSeconds: 300,
    }));

    const { promise } = runSequentialPdfUploadQueue(
      "subj-1",
      [makeAsset("bad", "fake.pdf"), makeAsset("good", "real.pdf")],
      () => undefined,
      {
        createDocumentFn,
        uploadBinaryFn: () => ({
          promise: Promise.resolve(),
          cancel: async () => undefined,
        }),
        processDocumentFn: async (docId) => ({
          document: makeDoc(docId, "real.pdf", "QUEUED"),
          queued: true,
        }),
        verifyMagicBytesFn: async (asset) =>
          asset.uri.includes("fake.pdf")
            ? { ok: false, reason: "Không đúng %PDF-" }
            : { ok: true },
      }
    );

    const results = await promise;
    expect(results[0].status).toBe("failed");
    expect(results[0].errorMessage).toContain("%PDF-");
    expect(results[1].status).toBe("queued");
    expect(createDocumentFn).toHaveBeenCalledTimes(1);
  });

  it("cancels active upload and marks remaining files cancelled when user cancels", async () => {
    let rejectActive!: (err: Error) => void;
    let uploadStarted!: () => void;
    const uploadStartedPromise = new Promise<void>((resolve) => {
      uploadStarted = resolve;
    });

    const deleteDocumentFn = jest.fn(async () => undefined);
    const { promise, controller } = runSequentialPdfUploadQueue(
      "subj-1",
      [makeAsset("1", "big1.pdf"), makeAsset("2", "big2.pdf")],
      () => undefined,
      {
        createDocumentFn: async ({ originalFilename }) => ({
          document: makeDoc("doc-1", originalFilename, "UPLOADED"),
          uploadUrl: "https://r2.example.com/doc-1",
          uploadMethod: "PUT",
          uploadHeaders: { "Content-Type": "application/pdf" },
          uploadExpiresInSeconds: 300,
        }),
        uploadBinaryFn: () => ({
          promise: new Promise<void>((_resolve, reject) => {
            rejectActive = reject;
            uploadStarted();
          }),
          cancel: async () => {
            rejectActive(new UploadCancelledError());
          },
        }),
        processDocumentFn: jest.fn(),
        deleteDocumentFn,
        verifyMagicBytesFn: async () => ({ ok: true }),
      }
    );

    await uploadStartedPromise;
    await controller.cancelCurrentAndRemaining();

    const results = await promise;
    expect(results[0].status).toBe("cancelled");
    expect(results[0].document).toBeNull();
    expect(results[1].status).toBe("cancelled");
    expect(deleteDocumentFn).toHaveBeenCalledWith("doc-1");
  });

  it("auto-cleans up UPLOADED draft document when binary upload fails", async () => {
    const deleteDocumentFn = jest.fn(async () => undefined);

    const { promise } = runSequentialPdfUploadQueue(
      "subj-1",
      [makeAsset("fail-upload", "broken.pdf")],
      () => undefined,
      {
        createDocumentFn: async ({ originalFilename }) => ({
          document: makeDoc("doc-orphan-1", originalFilename, "UPLOADED"),
          uploadUrl: "https://r2.example.com/doc-orphan-1",
          uploadMethod: "PUT",
          uploadHeaders: { "Content-Type": "application/pdf" },
          uploadExpiresInSeconds: 300,
        }),
        uploadBinaryFn: () => ({
          promise: Promise.reject(new Error("Network error")),
          cancel: async () => undefined,
        }),
        processDocumentFn: jest.fn(),
        deleteDocumentFn,
        verifyMagicBytesFn: async () => ({ ok: true }),
      }
    );

    const results = await promise;
    expect(results[0].status).toBe("failed");
    expect(results[0].document).toBeNull();
    expect(deleteDocumentFn).toHaveBeenCalledWith("doc-orphan-1");
  });
});

