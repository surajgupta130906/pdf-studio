"use client";

import { useEffect, useRef, useState } from "react";

import { validatePdfBatch } from "@/lib/pdf/validation";
import { inspect, release } from "@/lib/pdf/reader";
import { createWorkspace } from "@/store/workspace";
import type { FileValidationError } from "@/types/document";
import type { PDFPageState } from "@/types/page";
import type { PDFTool } from "@/types/tools";

export function useFileUpload(tool: PDFTool) {
  const [store] = useState(() => createWorkspace(tool));
  const [errors, setErrors] = useState<FileValidationError[]>([]);
  const lifetime = useRef(new AbortController());
  const documents = store((s) => s.documents);
  const busy = store((s) => s.status === "validating");
  useEffect(() => {
    const controller = (lifetime.current = new AbortController());
    return () => {
      controller.abort();
      store.getState().documents.forEach((d) => release(d.id));
    };
  }, [store, lifetime]);

  function reset() {
    store.getState().documents.forEach((d) => release(d.id));
    store.setState(store.getInitialState(), true);
    setErrors([]);
  }

  function remove(id: string) {
    if (documents.length === 1) return reset();
    release(id);
    const pages = store.getState().pages.filter((p) => p.sourceFileId !== id);
    store.setState({
      documents: documents
        .filter((d) => d.id !== id)
        .map((d, order) => ({ ...d, order })),
      pages,
      original: pages,
      error: null,
    });
    setErrors([]);
  }

  async function add(incomingFiles: File[], replace?: string) {
    const current = store.getState();
    if (!incomingFiles.length || !["idle", "ready"].includes(current.status))
      return;
    const { signal } = lifetime.current;
    store.setState({ status: "validating", error: null });
    const allowMultiple = tool === "merge";
    const target = allowMultiple ? replace : current.documents[0]?.id;
    try {
      const result = await validatePdfBatch({
        incomingFiles,
        existingDocuments: current.documents,
        allowMultiple,
        replacingDocumentId: target,
      });
      const next = [...current.documents];
      let pages: PDFPageState[] = [...current.pages];
      let added = 0;
      for (const doc of result.accepted) {
        if (signal.aborted) return;
        try {
          const parsed = await inspect(doc, signal);
          doc.pageCount = parsed.length;
          if (target) {
            release(target);
            pages = pages.filter((p) => p.sourceFileId !== target);
            next[next.findIndex((d) => d.id === target)] = doc;
          } else next.push(doc);
          pages = pages.concat(parsed);
          added++;
        } catch (e) {
          result.errors.push({
            id: doc.id,
            fileName: doc.name,
            code: "READ_ERROR",
            message: e instanceof Error ? e.message : "Cannot read PDF.",
          });
        }
      }
      if (signal.aborted) return;
      setErrors(result.errors);
      if (added) {
        store.setState({
          ...(allowMultiple ? {} : store.getInitialState()),
          documents: next.map((d, order) => ({ ...d, order })),
          pages,
          original: pages,
          status: "ready",
        });
      }
    } finally {
      if (!signal.aborted)
        store.setState({
          status: store.getState().documents.length ? "ready" : "idle",
        });
    }
  }
  return { store, documents, busy, add, remove, reset, errors, setErrors };
}
export type Upload = ReturnType<typeof useFileUpload>;
