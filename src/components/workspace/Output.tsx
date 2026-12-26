import { useEffect, useState } from "react";
import { formatFileSize } from "@/lib/utils/formatters";
import { createDocumentState } from "@/lib/utils/fileUtils";
import { inspect } from "@/lib/pdf/reader";
import type { PDFPageState } from "@/types/page";
import type { Store } from "@/store/workspace";
import { Preview } from "./Preview";

export interface Result {
  blob: Blob;
  name: string;
  pageCount: number;
  fileCount: number;
}

export function Output({
  store,
  result,
  cancel,
  back,
  reset,
  title,
}: {
  store: Store;
  result: Result | null;
  cancel: () => void;
  back: () => void;
  reset: () => void;
  title: string;
}) {
  const [url, setUrl] = useState("");
  const [pages, setPages] = useState<PDFPageState[]>([]);
  const [failed, setFailed] = useState(false);
  const progress = store((s) => s.progress);
  const step = store((s) => s.step);
  useEffect(() => {
    if (!result) return;
    const controller = new AbortController();
    const href = URL.createObjectURL(result.blob);
    Promise.resolve().then(() => setUrl(href));
    if (result.blob.type === "application/pdf") {
      const doc = createDocumentState(new File([result.blob], result.name), 0);
      inspect(doc, controller.signal)
        .then(setPages)
        .catch(() => {
          if (!controller.signal.aborted) setFailed(true);
        });
    }
    return () => {
      controller.abort();
      URL.revokeObjectURL(href);
    };
  }, [result]);
  return (
    <div className="panel mx-auto max-w-lg text-center" role="status">
      {result ? (
        <>
          <h2 className="text-xl font-semibold text-green-700">
            Your file is ready
          </h2>
          <strong className="break-all">{result.name}</strong>
          <p>
            {formatFileSize(result.blob.size)} · {result.pageCount}{" "}
            {result.pageCount === 1 ? "page" : "pages"} · {result.fileCount}{" "}
            {result.fileCount === 1 ? "PDF" : "PDFs"}
          </p>
          {!!pages.length && <Preview pages={pages} />}
          {failed && <p>Preview unavailable</p>}
          {url && (
            <a className="primary" href={url} download={result.name}>
              Download
            </a>
          )}
          <button onClick={back}>Return to workspace</button>
          <button onClick={reset}>Start over</button>
        </>
      ) : (
        <>
          <strong>{title}</strong>
          <p>{step}</p>
          <progress
            className="w-full"
            aria-label={title + " progress"}
            max={100}
            value={progress || undefined}
          />
          <button onClick={cancel}>Cancel</button>
        </>
      )}
    </div>
  );
}
