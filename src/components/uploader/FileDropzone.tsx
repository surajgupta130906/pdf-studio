"use client";

import { useCallback, type CSSProperties, type MouseEvent } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { FileUp, Lock, Upload } from "lucide-react";
import { APP_CONFIG, REACT_DROPZONE_ACCEPT } from "@/constants/config";
import { cn } from "@/lib/utils/cn";
import { LoadingIndicator } from "@/components/shared/LoadingIndicator";
import type { ToolConfig } from "@/types/tools";

export interface FileDropzoneProps {
  tool: ToolConfig;
  allowMultiple: boolean;
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
  isValidating?: boolean;
  compact?: boolean;
}

export function FileDropzone({
  tool,
  allowMultiple,
  onFilesSelected,
  disabled = false,
  isValidating = false,
  compact = false,
}: FileDropzoneProps) {
  const handleDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      // Forward both accepted and rejected File objects to the single
      // validation pipeline so error messages stay uniform across browsers.
      const allDroppedFiles = [
        ...acceptedFiles,
        ...fileRejections.map((rejection) => rejection.file),
      ];
      if (allDroppedFiles.length > 0) {
        onFilesSelected(allDroppedFiles);
      }
    },
    [onFilesSelected],
  );

  const {
    getRootProps,
    getInputProps,
    inputRef,
    isDragActive,
    isDragReject,
    open,
  } = useDropzone({
    onDrop: handleDrop,
    accept: REACT_DROPZONE_ACCEPT,
    multiple: allowMultiple,
    disabled: disabled || isValidating,
    noKeyboard: false,
  });

  const handleSelectButtonClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();

      if (disabled || isValidating) {
        return;
      }

      // Invoke the underlying file input directly inside the user gesture
      // and reset its value so re-selecting the same file always fires onChange.
      if (inputRef.current) {
        inputRef.current.value = "";
        inputRef.current.click();
        return;
      }

      open();
    },
    [disabled, isValidating, inputRef, open],
  );

  const styleVars = {
    "--dropzone-accent": tool.accentColor,
    "--dropzone-hover": tool.accentHoverColor,
    "--dropzone-soft": tool.softBackground,
    "--dropzone-border": tool.borderColor,
  } as CSSProperties;

  const borderColor = isDragReject
    ? "#DC2626"
    : isDragActive
      ? tool.accentColor
      : undefined;

  const backgroundColor = isDragReject
    ? "#FEF2F2"
    : isDragActive
      ? tool.softBackground
      : undefined;

  if (compact)
    return (
      <div
        {...getRootProps({
          "aria-label": allowMultiple ? "Add PDFs" : "Replace PDF",
          className:
            "bar rounded-xl border border-dashed border-slate-300 bg-white p-2 cursor-pointer",
        })}
      >
        <input {...getInputProps()} />
        <span>
          {isValidating
            ? "Checking PDF…"
            : isDragActive
              ? "Drop here"
              : allowMultiple
                ? "Drop more PDFs here"
                : "Drop a replacement here"}
        </span>
        <button disabled={isValidating} onClick={handleSelectButtonClick}>
          <Upload />
          {allowMultiple ? "Add more PDF files" : "Replace"}
        </button>
      </div>
    );
  return (
    <div
      {...getRootProps({
        style: {
          ...styleVars,
          borderColor,
          backgroundColor,
        },
        "aria-label": allowMultiple
          ? `${tool.title} file dropzone. Drag and drop PDF files or press Enter to browse.`
          : `${tool.title} file dropzone. Drag and drop a PDF file or press Enter to browse.`,
      })}
      className={cn(
        "group relative mx-auto flex w-full max-w-[820px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--color-border-strong)] bg-white text-center transition-all duration-150 cursor-pointer",
        "hover:border-[var(--color-text-muted)] hover:bg-[#FCFDFF]",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        (disabled || isValidating) && "cursor-not-allowed opacity-70",
        "min-h-[280px] px-6 py-12 sm:min-h-[320px] sm:px-10 sm:py-14",
      )}
    >
      <input {...getInputProps()} />

      <div
        className={cn(
          "flex items-center justify-center rounded-2xl border transition-transform duration-150",
          "mb-5 h-16 w-16",
          isDragActive && !isDragReject && "scale-105",
        )}
        style={{
          backgroundColor: isDragReject ? "#FEE2E2" : tool.softBackground,
          borderColor: isDragReject ? "#FECACA" : tool.borderColor,
          color: isDragReject ? "#DC2626" : tool.accentColor,
        }}
      >
        {isDragActive ? (
          <Upload className="h-7 w-7" aria-hidden="true" />
        ) : (
          <FileUp className="h-7 w-7" aria-hidden="true" />
        )}
      </div>

      <p className="text-[17px] font-semibold text-[var(--color-text-primary)] sm:text-[19px]">
        {isDragReject
          ? "Only PDF documents are supported"
          : isDragActive
            ? tool.dragActivePrompt
            : tool.dropzonePrompt}
      </p>

      {!isDragActive ? (
        <>
          <span className="mt-2 text-xs font-medium tracking-wide text-[var(--color-text-muted)] uppercase">
            or
          </span>

          <button
            type="button"
            disabled={disabled || isValidating}
            onClick={handleSelectButtonClick}
            style={{
              backgroundColor:
                tool.id === "split" ? "#B45309" : tool.accentHoverColor,
            }}
            className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-[15px] font-medium text-white shadow-sm transition-all duration-150 hover:brightness-95 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{tool.primaryButtonLabel}</span>
          </button>
        </>
      ) : (
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          {isDragReject
            ? "Please drop files with a .pdf extension."
            : "Release to validate locally in your browser."}
        </p>
      )}

      {isValidating ? (
        <div className="mt-5">
          <LoadingIndicator label="Checking PDF…" size="sm" />
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
          <Lock
            className="h-3.5 w-3.5 shrink-0 text-[var(--color-success)]"
            aria-hidden="true"
          />
          <span>{APP_CONFIG.dropzonePrivacyNote}</span>
        </div>
      )}
    </div>
  );
}
