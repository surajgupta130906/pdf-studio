"use client";

import { Plus, Trash2, Info } from "lucide-react";
import { FileItem } from "@/components/uploader/FileItem";
import { Button } from "@/components/shared/Button";
import { formatFileCount, formatFileSize } from "@/lib/utils/formatters";
import type { PDFDocumentState } from "@/types/document";

interface FileListProps {
  documents: readonly PDFDocumentState[];
  totalSize: number;
  allowMultiple: boolean;
  accentColor: string;
  softBackground: string;
  borderColor: string;
  onAddMore?: () => void;
  onRemove: (id: string) => void;
  onReplace: (id: string, file: File) => void;
  onClearAll: () => void;
  disabled?: boolean;
}

export function FileList({
  documents,
  totalSize,
  allowMultiple,
  accentColor,
  softBackground,
  borderColor,
  onAddMore,
  onRemove,
  onReplace,
  onClearAll,
  disabled = false,
}: FileListProps) {
  if (documents.length === 0) {
    return null;
  }

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            {formatFileCount(documents.length)}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
            Combined size:{" "}
            <span className="font-medium text-[var(--color-text-primary)]">
              {formatFileSize(totalSize)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowMultiple && onAddMore ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={onAddMore}
              disabled={disabled}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Add more files
            </Button>
          ) : null}

          <Button
            variant="danger"
            size="sm"
            onClick={onClearAll}
            disabled={disabled}
            leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Clear all
          </Button>
        </div>
      </div>

      <ul
        aria-label="Selected PDF files"
        className="mt-4 space-y-3"
      >
        {documents.map((doc) => (
          <FileItem
            key={doc.id}
            document={doc}
            accentColor={accentColor}
            softBackground={softBackground}
            borderColor={borderColor}
            showOrder={allowMultiple}
            onRemove={onRemove}
            onReplace={onReplace}
            disabled={disabled}
          />
        ))}
      </ul>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/70 px-4 py-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
          aria-hidden="true"
        />
        <p>
          Basic signature validation checks file type and PDF header bytes
          only. Full structural PDF parsing, page thumbnails, and document
          processing will be enabled in upcoming Week 1 iterations.
        </p>
      </div>
    </div>
  );
}
