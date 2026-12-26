/**
 * Format byte counts into human-readable file sizes (binary base 1024).
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "0 B";
  }

  if (bytes < 1024) {
    return `${Math.round(bytes)} B`;
  }

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) {
    return kilobytes < 10
      ? `${kilobytes.toFixed(1)} KB`
      : `${Math.round(kilobytes)} KB`;
  }

  const megabytes = kilobytes / 1024;
  if (megabytes < 1024) {
    return megabytes < 10
      ? `${megabytes.toFixed(2)} MB`
      : `${megabytes.toFixed(1)} MB`;
  }

  const gigabytes = megabytes / 1024;
  return `${gigabytes.toFixed(2)} GB`;
}

export function formatFileCount(count: number): string {
  return count === 1 ? "1 file selected" : `${count} files selected`;
}

/**
 * Truncate long filenames in the middle while preserving the file extension.
 */
export function truncateFileName(name: string, maxLength = 48): string {
  if (name.length <= maxLength) {
    return name;
  }

  const lastDot = name.lastIndexOf(".");
  const extension = lastDot > 0 ? name.slice(lastDot) : "";
  const baseName = lastDot > 0 ? name.slice(0, lastDot) : name;

  const available = maxLength - extension.length - 3;
  if (available <= 6) {
    return `${name.slice(0, maxLength - 3)}...`;
  }

  const startLength = Math.ceil(available * 0.65);
  const endLength = available - startLength;

  return `${baseName.slice(0, startLength)}...${baseName.slice(-endLength)}${extension}`;
}
