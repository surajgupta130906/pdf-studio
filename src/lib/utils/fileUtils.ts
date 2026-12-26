import type { PDFDocumentState } from "@/types/document";

let fallbackCounter = 0;

/**
 * Generate a stable unique identifier suitable for React keys and workspace state.
 */
export function generateId(prefix = "id"): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}_${crypto.randomUUID()}`;
  }

  fallbackCounter += 1;
  return `${prefix}_${Date.now()}_${fallbackCounter}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getFileExtension(fileName: string): string {
  const lastDotIndex = fileName.lastIndexOf(".");
  if (lastDotIndex <= 0 || lastDotIndex === fileName.length - 1) {
    return "";
  }
  return fileName.slice(lastDotIndex).toLowerCase();
}

export function isSameFile(fileA: File, fileB: File): boolean {
  return (
    fileA.name === fileB.name &&
    fileA.size === fileB.size &&
    fileA.lastModified === fileB.lastModified
  );
}

export function isDuplicateDocument(
  file: File,
  existingDocuments: readonly PDFDocumentState[]
): boolean {
  return existingDocuments.some((doc) => isSameFile(doc.file, file));
}

export function calculateTotalSize(
  documents: readonly PDFDocumentState[]
): number {
  return documents.reduce((total, doc) => total + doc.size, 0);
}

export function createDocumentState(
  file: File,
  order: number
): PDFDocumentState {
  return {
    id: generateId("doc"),
    file,
    name: file.name,
    size: file.size,
    pageCount: null,
    order,
    status: "ready",
  };
}
