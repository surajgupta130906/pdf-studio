import type { Plan, WorkerRequest, WorkerResponse } from "@/types/worker";
import type { PDFDocumentState } from "@/types/document";
import { generateId } from "../utils/fileUtils";

export function run(
  plan: Plan,
  docs: PDFDocumentState[],
  notify: (message: WorkerResponse) => void,
) {
  const jobId = generateId("job");
  let worker: Worker | undefined;
  let closed = false;
  function finish(message: WorkerResponse) {
    if (closed || message.jobId !== jobId) return;
    if (message.type !== "PROGRESS" && message.type !== "STARTED") {
      closed = true;
      worker?.terminate();
    }
    notify(message);
  }
  const fail = () =>
    finish({
      jobId,
      type: "ERROR",
      message: "PDF worker failed. Try again or replace the file.",
    });
  async function start() {
    // Always transfer fresh reads. PDF.js owns its own independent buffers.
    const documents = await Promise.all(
      docs.map(async (d) => ({ id: d.id, buffer: await d.file.arrayBuffer() })),
    );
    if (closed) return;
    worker = new Worker(
      new URL("../../workers/pdf.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onerror = worker.onmessageerror = fail;
    worker.onmessage = (e: MessageEvent<WorkerResponse>) => finish(e.data);
    worker.postMessage(
      { ...plan, documents, jobId } satisfies WorkerRequest,
      documents.map((d) => d.buffer),
    );
  }
  void start().catch(fail);
  // Termination also interrupts synchronous serialization.
  return () => finish({ jobId, type: "CANCELLED" });
}
