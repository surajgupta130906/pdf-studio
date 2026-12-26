"use client";

import { Studio } from "@/components/workspace/Studio";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ToolIcon } from "@/components/shared/ToolIcon";
import { FileDropzone } from "@/components/uploader/FileDropzone";

import { FileValidationMessage } from "@/components/uploader/FileValidationMessage";

import { getToolConfig } from "@/constants/tools";
import { useFileUpload } from "@/hooks/useFileUpload";
import type { PDFTool } from "@/types/tools";

interface ToolPageShellProps {
  toolId: PDFTool;
}

export function ToolPageShell({ toolId }: ToolPageShellProps) {
  const tool = getToolConfig(toolId);
  const upload = useFileUpload(toolId);
  const { documents, errors, setErrors, busy, add } = upload;
  const validation = (
    <FileValidationMessage
      errors={errors}
      onDismissError={(id) => setErrors(errors.filter((e) => e.id !== id))}
      onDismissAll={() => setErrors([])}
    />
  );
  if (documents.length)
    return (
      <Container className="py-5">
        {validation}
        <Studio upload={upload} tool={tool} />
      </Container>
    );
  return (
    <section className="py-8 sm:py-12">
      <Container size="narrow">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg py-1 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Tools</span>
          </Link>
        </div>
        <div className="text-center">
          <div
            className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border"
            style={{
              backgroundColor: tool.softBackground,
              borderColor: tool.borderColor,
            }}
          >
            <ToolIcon tool={tool.id} className="h-8 w-8" />
          </div>

          <h1 className="text-[30px] font-semibold tracking-[-0.025em] text-[var(--color-text-primary)] sm:text-[38px]">
            {tool.pageHeading}
          </h1>

          <p className="mx-auto mt-2.5 max-w-xl text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-[17px]">
            {tool.pageDescription}
          </p>
        </div>
        <div className="mt-8 sm:mt-10">
          <FileDropzone
            tool={tool}
            allowMultiple={tool.multipleFiles}
            onFilesSelected={(files) => void add(files)}
            isValidating={busy}
          />
          {validation}
        </div>
      </Container>
    </section>
  );
}
