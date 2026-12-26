import { APP_CONFIG } from "@/constants/config";
import type {
  FileValidationError,
  FileValidationErrorCode,
  FileValidationResult,
  PDFDocumentState,
  UploadValidationSummary,
} from "@/types/document";
import {
  createDocumentState,
  generateId,
  getFileExtension,
  isDuplicateDocument,
  isSameFile,
} from "@/lib/utils/fileUtils";

function createValidationError(
  file: File,
  code: FileValidationErrorCode,
  message: string
): FileValidationError {
  return {
    id: generateId("err"),
    fileName: file.name,
    fileSize: file.size,
    code,
    message,
  };
}

function containsPdfSignature(buffer: ArrayBuffer): boolean {
  const bytes = new Uint8Array(buffer);
  const token = APP_CONFIG.pdfSignatureToken;
  const tokenLength = token.length;

  if (bytes.length < tokenLength) {
    return false;
  }

  for (let i = 0; i <= bytes.length - tokenLength; i += 1) {
    let matched = true;
    for (let j = 0; j < tokenLength; j += 1) {
      if (bytes[i + j] !== token.charCodeAt(j)) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return true;
    }
  }

  return false;
}

/**
 * Performs lightweight client-side PDF validation by checking extension,
 * MIME type (when provided), non-empty size, and the `%PDF-` header signature
 * within the first 1024 bytes.
 *
 * NOTE: This does NOT verify complete structural PDF integrity, corruption,
 * or password protection. Full parsing via PDF.js / pdf-lib is scheduled for
 * Week 1, Iteration 2.
 */
export async function validatePdfFile(
  file: File
): Promise<FileValidationResult> {
  if (file.size === 0) {
    return {
      valid: false,
      file,
      error: createValidationError(
        file,
        "EMPTY_FILE",
        "This file is empty."
      ),
    };
  }

  const extension = getFileExtension(file.name);
  const hasValidExtension = (
    APP_CONFIG.acceptedExtensions as readonly string[]
  ).includes(extension);

  if (!hasValidExtension) {
    return {
      valid: false,
      file,
      error: createValidationError(
        file,
        "INVALID_EXTENSION",
        "Please select a valid PDF document."
      ),
    };
  }

  const normalizedMime = file.type.trim().toLowerCase();
  const hasValidMime =
    normalizedMime === "" ||
    (APP_CONFIG.acceptedMimeTypes as readonly string[]).includes(
      normalizedMime
    );

  if (!hasValidMime) {
    return {
      valid: false,
      file,
      error: createValidationError(
        file,
        "INVALID_MIME_TYPE",
        "Please select a valid PDF document."
      ),
    };
  }

  try {
    const sliceEnd = Math.min(file.size, APP_CONFIG.pdfSignatureScanBytes);
    const headerBuffer = await file.slice(0, sliceEnd).arrayBuffer();

    if (!containsPdfSignature(headerBuffer)) {
      return {
        valid: false,
        file,
        error: createValidationError(
          file,
          "INVALID_SIGNATURE",
          "This file does not appear to be a valid PDF."
        ),
      };
    }
  } catch {
    return {
      valid: false,
      file,
      error: createValidationError(
        file,
        "READ_ERROR",
        "Could not read this file. Please try selecting it again."
      ),
    };
  }

  return { valid: true, file };
}

export interface ValidateBatchOptions {
  incomingFiles: readonly File[];
  existingDocuments: readonly PDFDocumentState[];
  allowMultiple: boolean;
  /** If replacing a specific document on a single-file or multi-file tool. */
  replacingDocumentId?: string;
}

/**
 * Validates a batch of incoming files while preserving valid files even when
 * other files in the same selection fail validation.
 */
export async function validatePdfBatch({
  incomingFiles,
  existingDocuments,
  allowMultiple,
  replacingDocumentId,
}: ValidateBatchOptions): Promise<UploadValidationSummary> {
  const accepted: PDFDocumentState[] = [];
  const errors: FileValidationError[] = [];
  let duplicateCount = 0;

  if (incomingFiles.length === 0) {
    return { accepted, errors, duplicateCount };
  }

  if (!allowMultiple && incomingFiles.length > 1) {
    const extraFile = incomingFiles[1];
    if (extraFile) {
      errors.push(
        createValidationError(
          extraFile,
          "MULTIPLE_NOT_ALLOWED",
          "Only one PDF can be selected for this tool."
        )
      );
    }
  }

  const filesToInspect = allowMultiple
    ? incomingFiles
    : incomingFiles.slice(0, 1);

  const comparisonPool = replacingDocumentId
    ? existingDocuments.filter((doc) => doc.id !== replacingDocumentId)
    : existingDocuments;

  const acceptedFilesInBatch: File[] = [];
  let nextOrder = existingDocuments.length;

  for (const file of filesToInspect) {
    const isDuplicateExisting =
      allowMultiple && isDuplicateDocument(file, comparisonPool);
    const isDuplicateInBatch = acceptedFilesInBatch.some((existing) =>
      isSameFile(existing, file)
    );

    if (isDuplicateExisting || isDuplicateInBatch) {
      duplicateCount += 1;
      errors.push(
        createValidationError(
          file,
          "DUPLICATE_FILE",
          "This file has already been selected."
        )
      );
      continue;
    }

    const result = await validatePdfFile(file);

    if (!result.valid) {
      errors.push(result.error);
      continue;
    }

    acceptedFilesInBatch.push(file);
    accepted.push(createDocumentState(file, nextOrder));
    nextOrder += 1;
  }

  return { accepted, errors, duplicateCount };
}
