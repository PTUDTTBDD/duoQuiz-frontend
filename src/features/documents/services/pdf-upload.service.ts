import { Platform } from "react-native";
import type * as FileSystemLegacyType from "expo-file-system/legacy";
import { ApiClientError } from "@/api/client";
import { hasPdfMagicHeader, validatePdfFile } from "@/lib/file-validation";
import {
  createDocument,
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

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeBase64Prefix(base64: string): Uint8Array {
  if (typeof globalThis.atob === "function") {
    const bin = globalThis.atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, "");
  const out: number[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    const c1 = BASE64_CHARS.indexOf(clean[i]);
    const c2 = BASE64_CHARS.indexOf(clean[i + 1]);
    const c3 = i + 2 < clean.length ? BASE64_CHARS.indexOf(clean[i + 2]) : -1;
    const c4 = i + 3 < clean.length ? BASE64_CHARS.indexOf(clean[i + 3]) : -1;
    if (c1 < 0 || c2 < 0) break;
    out.push((c1 << 2) | (c2 >> 4));
    if (c3 >= 0) out.push(((c2 & 15) << 4) | (c3 >> 2));
    if (c4 >= 0) out.push(((c3 & 3) << 6) | c4);
  }
  return new Uint8Array(out);
}

/**
 * Kiểm tra magic bytes %PDF- phía client khi thiết bị cho phép đọc 5 byte đầu.
 * Nếu trình chọn tệp không hỗ trợ đọc 1 phần (một số content:// URI), bỏ qua để backend kiểm chứng.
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

    const fsLegacy = require("expo-file-system/legacy") as typeof FileSystemLegacyType;
    const base64Head = await fsLegacy.readAsStringAsync(asset.uri, {
      encoding: fsLegacy.EncodingType.Base64,
      position: 0,
      length: 5,
    });
    const bytes = decodeBase64Prefix(base64Head);
    if (!hasPdfMagicHeader(bytes)) {
      return {
        ok: false,
        reason: "Nội dung tệp không đúng chuẩn PDF (%PDF-). Vui lòng chọn tệp PDF hợp lệ.",
      };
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
    const fsLegacy = require("expo-file-system/legacy") as typeof FileSystemLegacyType;
    const info = await fsLegacy.getInfoAsync(asset.uri);
    if (info.exists && typeof info.size === "number" && info.size > 0) {
      return info.size;
    }
  } catch {
    // Fallback null
  }
  return null;
}

/**
 * Upload nhị phân trực tiếp lên Presigned PUT URL (Cloudflare R2 / MinIO):
 * - Android/iOS: stream trực tiếp từ ổ đĩa bằng expo-file-system (không tốn RAM cho file 25 MB).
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

  const fsLegacy = require("expo-file-system/legacy") as typeof FileSystemLegacyType;
  let cancelled = false;
  const task = fsLegacy.createUploadTask(
    uploadUrl,
    uri,
    {
      httpMethod: "PUT",
      uploadType: fsLegacy.FileSystemUploadType.BINARY_CONTENT,
      headers: uploadHeaders,
    },
    (progressData) => {
      if (progressData.totalBytesExpectedToSend > 0) {
        const pct = Math.min(
          100,
          Math.round((progressData.totalBytesSent / progressData.totalBytesExpectedToSend) * 100)
        );
        onProgress?.(pct);
      }
    }
  );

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
        await task.cancelAsync();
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
 * Lỗi ở một tệp không chặn các tệp hợp lệ phía sau; hỗ trợ hủy bất kỳ lúc nào.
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

  const promise = (async () => {
    for (let i = 0; i < assets.length; i += 1) {
      const asset = assets[i];
      if (stopRequested) {
        updateAt(i, { status: "cancelled", errorMessage: "Đã hủy trước khi tải lên." });
        continue;
      }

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

        updateAt(i, { document: created.document, progress: 5 });

        if (stopRequested) {
          updateAt(i, { status: "cancelled", errorMessage: "Đã hủy tải lên." });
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
          updateAt(i, { status: "cancelled", errorMessage: "Đã hủy tải lên." });
          continue;
        }

        updateAt(i, { status: "processing", progress: 98 });
        const processed = await processFn(created.document.id);
        updateAt(i, {
          status: "queued",
          progress: 100,
          document: processed.document,
          errorMessage: null,
        });
      } catch (error) {
        activeUpload = null;
        if (error instanceof UploadCancelledError || stopRequested) {
          updateAt(i, { status: "cancelled", errorMessage: "Đã hủy tải lên." });
          continue;
        }
        const message =
          error instanceof ApiClientError
            ? error.message
            : error instanceof Error && error.message
              ? error.message
              : "Tải tệp lên thất bại. Vui lòng thử lại.";
        updateAt(i, { status: "failed", errorMessage: message });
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
