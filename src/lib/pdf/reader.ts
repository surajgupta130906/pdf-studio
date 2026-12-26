import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import type { PDFPageState, Rotation } from "@/types/page";
import type { PDFDocumentState } from "@/types/document";

const tasks = new Map<
  string,
  { task: PDFDocumentLoadingTask; detach: () => void }
>();
export const handles = new Map<string, PDFDocumentProxy>();
export const thumbnails = new Map<string, HTMLCanvasElement>();

export function release(id: string) {
  handles.delete(id);
  const entry = tasks.get(id);
  entry?.detach();
  void entry?.task.destroy().catch(() => {});
  tasks.delete(id);
  for (const key of thumbnails.keys())
    if (key.startsWith(id + ":")) thumbnails.delete(key);
}

export async function inspect(doc: PDFDocumentState, signal: AbortSignal) {
  const [pdf, data] = await Promise.all([
    import("pdfjs-dist"),
    doc.file.arrayBuffer(),
  ]);
  signal.throwIfAborted();
  pdf.GlobalWorkerOptions.workerSrc = "/pdfjs/build/pdf.worker.min.mjs";
  pdf.GlobalWorkerOptions.rendererSrc = "/pdfjs/build/pdf.renderer.min.mjs";
  const task = pdf.getDocument({
    data,
    stopAtErrors: true,
    verbosity: 0,
    cMapUrl: "/pdfjs/cmaps/",
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    wasmUrl: "/pdfjs/wasm/",
    iccUrl: "/pdfjs/iccs/",
  });
  const abort = () => release(doc.id);
  tasks.set(doc.id, {
    task,
    detach: () => signal.removeEventListener("abort", abort),
  });
  signal.addEventListener("abort", abort, { once: true });
  try {
    const handle = await task.promise;
    if (await handle.getPermissions()) throw new Error("Encrypted");
    if (!handle.numPages) throw new Error("Empty");
    const pages: PDFPageState[] = [];
    for (let i = 0; i < handle.numPages; i++) {
      const page = await handle.getPage(i + 1);
      const { width, height } = page.getViewport({ scale: 1, rotation: 0 });
      if (!(width > 0 && height > 0 && Number.isFinite(width + height)))
        throw new Error();
      pages.push({
        id: doc.id + ":" + i,
        sourceFileId: doc.id,
        sourcePageIndex: i,
        originalRotation: page.rotate as Rotation,
        rotation: 0,
        width,
        height,
        isBlank: false,
        deletedFlag: false,
      });
    }
    signal.throwIfAborted();
    handles.set(doc.id, handle);
    return pages;
  } catch (error) {
    release(doc.id);
    const locked =
      error instanceof Error &&
      (error.name === "PasswordException" || error.message === "Encrypted");
    throw new Error(
      locked
        ? "Encrypted or password-protected PDFs are unsupported."
        : "Cannot read this PDF. It may be empty or damaged.",
    );
  }
}
