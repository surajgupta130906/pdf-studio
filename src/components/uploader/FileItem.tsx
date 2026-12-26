"use client";

import { useRef, type ChangeEvent } from "react";
import { FileText, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { formatFileSize, truncateFileName } from "@/lib/utils/formatters";
import type { PDFDocumentState } from "@/types/document";

interface FileItemProps {
  document: PDFDocumentState;
  accentColor: string;
  softBackground: string;
  borderColor: string;
  showOrder?: boolean;
  onRemove: (id: string) => void;
  onReplace: (id: string, file: File) => void;
  disabled?: boolean;
}

export function FileItem({
  document,
  accentColor,
  softBackground,
  borderColor,
  showOrder = false,
  onRemove,
  onReplace,
  disabled = false,
}: FileItemProps) {
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const handleReplaceClick = () => {
    replaceInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    // Reset input value so selecting the same file again triggers onChange.
    event.target.value = "";
    if (nextFile) {
      onReplace(document.id, nextFile);
    }
  };

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-[0_1px_2px_rgba(23,32,51,0.03)] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border"
          style={{
            backgroundColor: softBackground,
            borderColor,
          }}
        >
          <FileText
            className="h-5 w-5"
            style={{ color: accentColor }}
            aria-hidden="true"
          />
          {showOrder ? (
            <span
              className="absolute -top-1.5 -left-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white"
              style={{ backgroundColor: accentColor }}
              aria-label={`Position ${document.order + 1}`}
            >
              {document.order + 1}
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className="truncate text-[15px] font-medium text-[var(--color-text-primary)]"
            title={document.name}
          >
            {truncateFileName(document.name, 56)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-secondary)]">
            <span className="font-medium">{formatFileSize(document.size)}</span>
            <span aria-hidden="true" className="text-[var(--color-text-muted)]">
              •
            </span>
            <span>PDF Document</span>
            <Badge variant="success" className="px-2 py-0.5 text-[11px]">
              Signature verified
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
        <input
          ref={replaceInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={handleReplaceClick}
          disabled={disabled}
          aria-label={`Replace ${document.name}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Replace</span>
        </button>

        <button
          type="button"
          onClick={() => onRemove(document.id)}
          disabled={disabled}
          aria-label={`Remove ${document.name}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-error)] transition-colors hover:border-[#FECACA] hover:bg-[var(--color-error-soft)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Remove</span>
        </button>
      </div>
    </li>
  );
}
