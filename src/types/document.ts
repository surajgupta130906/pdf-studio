export type ProcessingStatus =
  | "idle"
  | "validating"
  | "loading"
  | "ready"
  | "processing"
  | "completed"
  | "cancelled"
  | "error";

export interface PDFDocumentState {
  id: string;
  file: File;
  name: string;
  size: number;
  /** Null only during initial validation. */
  pageCount: number | null;
  order: number;
  status: ProcessingStatus;
  error?: string;
}

export type FileValidationErrorCode =
  | "EMPTY_FILE"
  | "INVALID_EXTENSION"
  | "INVALID_MIME_TYPE"
  | "INVALID_SIGNATURE"
  | "MULTIPLE_NOT_ALLOWED"
  | "DUPLICATE_FILE"
  | "READ_ERROR";

export interface FileValidationError {
  id: string;
  fileName: string;
  fileSize?: number;
  code: FileValidationErrorCode;
  message: string;
}

export interface FileValidationSuccess {
  valid: true;
  file: File;
  warning?: string;
}

export interface FileValidationFailure {
  valid: false;
  file: File;
  error: FileValidationError;
}

export type FileValidationResult =
  | FileValidationSuccess
  | FileValidationFailure;

export interface UploadValidationSummary {
  accepted: PDFDocumentState[];
  errors: FileValidationError[];
  duplicateCount: number;
}

export interface OutputDocument {
  id: string;
  name: string;
  blob: Blob;
  size: number;
  pageCount: number;
  mimeType: string;
  createdAt: number;
}

