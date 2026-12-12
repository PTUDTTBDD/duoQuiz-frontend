import { Platform } from "react-native";
import type * as ExpoFileSystemModule from "expo-file-system";
import { ApiClientError } from "@/api/client";
import { hasPdfMagicHeader, validatePdfFile } from "@/lib/file-validation";
import {
  createDocument,
  deleteDocument,
  processDocument,
  type CreateDocumentResponse,
  type DocumentItem,
  type ProcessDocumentResponse,
} from "../api/documents.api";

export interface SelectedPdfAsset {
  localId: string;
  name: string;
  uri: string;
  size: number | null;
  mimeType: string | null;
  webFile?: Blob | null;
}

export type UploadQueueItemStatus =
  | "pending"
  | "uploading"
  | "processing"
  | "queued"
  | "failed"
  | "cancelled";

export interface UploadQueueItemState {
  asset: SelectedPdfAsset;
  status: UploadQueueItemStatus;
  progress: number;
  document: DocumentItem | null;
  errorMessage: string | null;
}

export interface UploadBinaryParams {
  uploadUrl: string;
  uploadHeaders: Record<string, string>;
  uri: string;
  webFile?: Blob | null;
  onProgress?: (percent: number) => void;
}

export interface CancellableUploadHandle {
  promise: Promise<void>;
  cancel: () => Promise<void>;
}

export class UploadCancelledError extends Error {
  constructor() {
    super("Đã hủy tải lên tệp PDF.");
    this.name = "UploadCancelledError";
  }
}

function loadExpoFileSystem(): typeof ExpoFileSystemModule {
  return require("expo-file-system") as typeof ExpoFileSystemModule;
}

/**
 * Kiểm tra magic bytes %PDF- phía client khi thiết bị cho phép đọc 5 byte đầu.
 * Trên Android (content:// URI) và iOS dùng expo-file-system v58 `File`.
 * Nếu trình chọn tệp không hỗ trợ đọc 1 phần, bỏ qua an toàn để backend kiểm chứng.
 */
export async function verifyPdfMagicBytesSafely(
  asset: Pick<SelectedPdfAsset, "uri" | "webFile">
): Promise<{ ok: boolean; reason?: string }> {
  try {
    if (Platform.OS === "web") {
      if (asset.webFile && typeof asset.webFile.slice === "function") {
        const buffer = await asset.webFile.slice(0, 5).arrayBuffer();
        const bytes = new Uint8Array(buffer);
        if (!hasPdfMagicHeader(bytes)) {
          return {
            ok: false,
            reason: "Nội dung tệp không đúng chuẩn PDF (%PDF-). Vui lòng chọn tệp PDF hợp lệ.",
          };
        }
      }
      return { ok: true };
    }

    const { File } = loadExpoFileSystem();
    const nativeFile = new File(asset.uri);
    if (typeof nativeFile.slice === "function") {
      const headBuffer = await nativeFile.slice(0, 5).arrayBuffer();
      const bytes = new Uint8Array(headBuffer);
      if (bytes.length >= 5 && !hasPdfMagicHeader(bytes)) {
        return {
          ok: false,
          reason: "Nội dung tệp không đúng chuẩn PDF (%PDF-). Vui lòng chọn tệp PDF hợp lệ.",
        };
      }
    }
    return { ok: true };
  } catch {
    return { ok: true };
  }
}

/**
 * Resolve dung lượng thực tế của tệp nếu document picker không trả về `size`.
 */
export async function resolvePdfSizeBytes(asset: SelectedPdfAsset): Promise<number | null> {
  if (typeof asset.size === "number" && asset.size > 0) {
    return asset.size;
  }
  if (Platform.OS === "web") {
    return asset.webFile?.size ?? null;
  }
  try {
    const { File } = loadExpoFileSystem();
    const nativeFile = new File(asset.uri);
    const size = nativeFile.size;
    if (typeof size === "number" && size > 0) {
      return size;
    }
  } catch {
    // Fallback null
  }
  return null;
}

/**
 * Upload nhị phân trực tiếp lên Presigned PUT URL (Cloudflare R2 / MinIO):
 * - Android/iOS: stream trực tiếp bằng expo-file-system v58 `File.createUploadTask`
 *   (hỗ trợ thẳng Android `content://` trên cả Expo Go lẫn Release APK, không cần copy ra cache).
 * - Web: XMLHttpRequest PUT Blob có tiến độ % và hỗ trợ abort().
 */
export function startBinaryUploadToPresignedUrl(
  params: UploadBinaryParams
): CancellableUploadHandle {
  const { uploadUrl, uploadHeaders, uri, webFile, onProgress } = params;

  if (Platform.OS === "web") {
    let xhr: XMLHttpRequest | null = null;
    let cancelled = false;

    const promise = (async () => {
      const payload = webFile ?? (await (await fetch(uri)).blob());
      if (cancelled) {
        throw new UploadCancelledError();
      }
      await new Promise<void>((resolve, reject) => {
        xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl, true);
        for (const [key, value] of Object.entries(uploadHeaders)) {
          xhr.setRequestHeader(key, value);
        }
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
            onProgress?.(pct);
          }
        };
        xhr.onload = () => {
          if (xhr && xhr.status >= 200 && xhr.status < 300) {
            onProgress?.(100);
            resolve();
          } else {
            reject(
              new Error(
                `Tải tệp lên kho lưu trữ thất bại (HTTP ${xhr?.status ?? 0}). Vui lòng thử lại.`
              )
            );
          }
        };
        xhr.onerror = () => {
          reject(
            new Error(
              "Không thể kết nối tới kho lưu trữ (Cloudflare R2/S3). Kiểm tra kết nối mạng hoặc CORS."
            )
          );
        };
        xhr.onabort = () => {
          reject(new UploadCancelledError());
        };
        xhr.send(payload);
      });
    })();

    return {
      promise,
      cancel: async () => {
        cancelled = true;
        xhr?.abort();
      },
    };
  }

  const { File, UploadType } = loadExpoFileSystem();
  let cancelled = false;
  const nativeFile = new File(uri);
  const task = nativeFile.createUploadTask(uploadUrl, {
    httpMethod: "PUT",
    uploadType: UploadType.BINARY_CONTENT,
    headers: uploadHeaders,
    onProgress: (progressData) => {
      if (progressData.totalBytes > 0) {
        const pct = Math.min(
          100,
          Math.round((progressData.bytesSent / progressData.totalBytes) * 100)
        );
        onProgress?.(pct);
      }
    },
  });

  const promise = task
    .uploadAsync()
    .then((result) => {
      if (cancelled || !result) {
        throw new UploadCancelledError();
      }
      if (result.status < 200 || result.status >= 300) {
        throw new Error(
          `Tải tệp lên kho lưu trữ thất bại (HTTP ${result.status}). Vui lòng thử lại.`
        );
      }
      onProgress?.(100);
    })
    .catch((err) => {
      if (cancelled) {
        throw new UploadCancelledError();
      }
      throw err;
    });

  return {
    promise,
    cancel: async () => {
      cancelled = true;
      try {
        task.cancel();
      } catch {
        // Ignore if task already finished
      }
    },
  };
}

export interface SequentialUploadDeps {
  createDocumentFn?: (payload: {
    subjectId: string;
    originalFilename: string;
    mimeType: "application/pdf";
    sizeBytes: number;
  }) => Promise<CreateDocumentResponse>;
  uploadBinaryFn?: (params: UploadBinaryParams) => CancellableUploadHandle;
  processDocumentFn?: (documentId: string) => Promise<ProcessDocumentResponse>;
  deleteDocumentFn?: (documentId: string) => Promise<void>;
  resolveSizeFn?: (asset: SelectedPdfAsset) => Promise<number | null>;
  verifyMagicBytesFn?: (
    asset: Pick<SelectedPdfAsset, "uri" | "webFile">
  ) => Promise<{ ok: boolean; reason?: string }>;
}

export interface SequentialUploadController {
  cancelCurrentAndRemaining: () => Promise<void>;
}

/**
 * Tải lên tuần tự nhiều tệp PDF cho một môn học.
 * - Lỗi ở một tệp không chặn các tệp hợp lệ phía sau; hỗ trợ hủy bất kỳ lúc nào.
 * - Tự động dọn bản ghi nháp `UPLOADED` trên server nếu upload nhị phân thất bại hoặc bị hủy
 *   để không để lại tài liệu treo ở 0% trong danh sách môn học.
 */
export function runSequentialPdfUploadQueue(
  subjectId: string,
  assets: SelectedPdfAsset[],
  onItemUpdate: (localId: string, patch: Partial<UploadQueueItemState>) => void,
  deps: SequentialUploadDeps = {}
): { promise: Promise<UploadQueueItemState[]>; controller: SequentialUploadController } {
  const createFn = deps.createDocumentFn ?? createDocument;
  const uploadFn = deps.uploadBinaryFn ?? startBinaryUploadToPresignedUrl;
  const processFn = deps.processDocumentFn ?? processDocument;
  const deleteFn = deps.deleteDocumentFn ?? deleteDocument;
  const sizeFn = deps.resolveSizeFn ?? resolvePdfSizeBytes;
  const magicFn = deps.verifyMagicBytesFn ?? verifyPdfMagicBytesSafely;

  let stopRequested = false;
  let activeUpload: CancellableUploadHandle | null = null;

  const results: UploadQueueItemState[] = assets.map((asset) => ({
    asset,
    status: "pending",
    progress: 0,
    document: null,
    errorMessage: null,
  }));

  const updateAt = (index: number, patch: Partial<UploadQueueItemState>) => {
    results[index] = { ...results[index], ...patch };
    onItemUpdate(results[index].asset.localId, patch);
  };

  const cleanupDraftSafely = async (documentId: string | null) => {
    if (!documentId) return;
    try {
      await deleteFn(documentId);
    } catch {
      // Best-effort cleanup; user can still remove stale UPLOADED draft manually if network dropped
    }
  };

  const promise = (async () => {
    for (let i = 0; i < assets.length; i += 1) {
      const asset = assets[i];
      if (stopRequested) {
        updateAt(i, { status: "cancelled", errorMessage: "Đã hủy trước khi tải lên." });
        continue;
      }

      let createdDraftId: string | null = null;
      let processEnqueued = false;

      try {
        const sizeBytes = await sizeFn(asset);
        const validation = validatePdfFile({
          name: asset.name,
          mimeType: asset.mimeType,
          size: sizeBytes,
        });
        if (!validation.valid) {
          updateAt(i, {
            status: "failed",
            errorMessage: validation.reason ?? "Tệp PDF không hợp lệ.",
          });
          continue;
        }
        if (!sizeBytes || sizeBytes <= 0) {
          updateAt(i, {
            status: "failed",
            errorMessage: "Không xác định được dung lượng tệp PDF.",
          });
          continue;
        }

        const magic = await magicFn(asset);
        if (!magic.ok) {
          updateAt(i, {
            status: "failed",
            errorMessage: magic.reason ?? "Tệp không đúng định dạng PDF.",
          });
          continue;
        }

        updateAt(i, { status: "uploading", progress: 2, errorMessage: null });

        const created = await createFn({
          subjectId,
          originalFilename: asset.name.trim(),
          mimeType: "application/pdf",
          sizeBytes,
        });
        createdDraftId = created.document.id;

        updateAt(i, { document: created.document, progress: 5 });

        if (stopRequested) {
          await cleanupDraftSafely(createdDraftId);
          updateAt(i, { document: null, status: "cancelled", errorMessage: "Đã hủy tải lên." });
          continue;
        }

        activeUpload = uploadFn({
          uploadUrl: created.uploadUrl,
          uploadHeaders: created.uploadHeaders,
          uri: asset.uri,
          webFile: asset.webFile,
          onProgress: (pct) => {
            const scaled = Math.max(5, Math.min(95, Math.round(5 + pct * 0.9)));
            updateAt(i, { progress: scaled });
          },
        });

        await activeUpload.promise;
        activeUpload = null;

        if (stopRequested) {
          await cleanupDraftSafely(createdDraftId);
          updateAt(i, { document: null, status: "cancelled", errorMessage: "Đã hủy tải lên." });
          continue;
        }

        updateAt(i, { status: "processing", progress: 98 });
        const processed = await processFn(created.document.id);
        processEnqueued = true;
        updateAt(i, {
          status: "queued",
          progress: 100,
          document: processed.document,
          errorMessage: null,
        });
      } catch (error) {
        activeUpload = null;
        if (!processEnqueued) {
          await cleanupDraftSafely(createdDraftId);
        }
        if (error instanceof UploadCancelledError || stopRequested) {
          updateAt(i, {
            document: processEnqueued ? results[i].document : null,
            status: "cancelled",
            errorMessage: "Đã hủy tải lên.",
          });
          continue;
        }
        const message =
          error instanceof ApiClientError
            ? error.message
            : error instanceof Error && error.message
              ? error.message
              : "Tải tệp lên thất bại. Vui lòng thử lại.";
        updateAt(i, {
          document: processEnqueued ? results[i].document : null,
          status: "failed",
          errorMessage: message,
        });
      }
    }
    return results;
  })();

  return {
    promise,
    controller: {
      cancelCurrentAndRemaining: async () => {
        stopRequested = true;
        if (activeUpload) {
          await activeUpload.cancel();
        }
      },
    },
  };
}
