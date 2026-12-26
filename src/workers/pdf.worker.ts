import { PDFDocument, degrees, EncryptedPDFError } from "pdf-lib";
import JSZip from "jszip";
import type { WorkerRequest, WorkerResponse } from "../types/worker";

function send(message: WorkerResponse) {
  const transfer =
    message.type === "SUCCESS" && message.buffer ? [message.buffer] : [];
  self.postMessage(message, { transfer });
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  const { jobId, documents, groups, pages, name, zip, type } = data;
  send({ jobId, type: "STARTED" });
  try {
    const sources = new Map<string, PDFDocument>();
    let pageCount = 0;
    for (const { id, buffer } of documents) {
      const pdf = await PDFDocument.load(buffer, { updateMetadata: false });
      if (!pdf.getPageCount()) throw new Error();
      sources.set(id, pdf);
      pageCount += pdf.getPageCount();
    }
    if (type === "INSPECT_PDF")
      return send({
        jobId,
        type: "SUCCESS",
        pageCount,
        fileCount: sources.size,
      });
    const total = groups.reduce((n, g) => n + g.length, 0);
    if (!total || (!zip && groups.length !== 1)) throw new Error();
    const archive = new JSZip();
    let done = 0;
    let buffer: ArrayBuffer | undefined;
    const report = (step: string) =>
      send({ jobId, type: "PROGRESS", done, total, step });
    for (const [i, group] of groups.entries()) {
      if (!group.length) throw new Error();
      const out = await PDFDocument.create();
      // One copier per source and output preserves shared fonts and images.
      const copies = new Map<number, ReturnType<PDFDocument["getPage"]>>();
      const batch = group.map((index) => pages[index]!);
      for (const [id, source] of sources) {
        const indexes = batch.flatMap((p, j) =>
          p.sourceFileId === id ? [j] : [],
        );
        if (!indexes.length) continue;
        const copied = await out.copyPages(
          source,
          indexes.map((j) => batch[j]!.sourcePageIndex!),
        );
        indexes.forEach((j, k) => copies.set(j, copied[k]!));
      }
      for (const [j, p] of batch.entries()) {
        const page = p.isBlank
          ? out.addPage([p.width, p.height])
          : out.addPage(copies.get(j)!);
        page.setRotation(degrees((p.originalRotation + p.rotation) % 360));
        done++;
        report("Assembled pages");
      }
      report("Saving PDF");
      const bytes = await out.save({ updateFieldAppearances: false });
      if (zip) {
        const label = type === "EXTRACT_PAGES" ? "page" : "range";
        archive.file(
          name + "-" + label + "-" + String(i + 1).padStart(3, "0") + ".pdf",
          bytes,
        );
      } else buffer = bytes.buffer as ArrayBuffer;
    }
    if (zip) {
      report("Creating ZIP");
      buffer = await archive.generateAsync({ type: "arraybuffer" });
    }
    send({
      jobId,
      type: "SUCCESS",
      buffer,
      pageCount: done,
      fileCount: groups.length,
    });
  } catch (error) {
    send({
      jobId,
      type: "ERROR",
      message:
        error instanceof EncryptedPDFError
          ? "Encrypted PDFs are unsupported."
          : "Could not process this PDF. Check for damage or unsupported content.",
    });
  }
};
