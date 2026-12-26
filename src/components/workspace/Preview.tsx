import { useEffect, useRef, useState } from "react";
import { render } from "@/lib/pdf/render";
import type { PDFPageState as Page } from "@/types/page";

function Canvas({ page, large = false }: { page: Page; large?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("Loading…");
  useEffect(
    () =>
      render(page, large, (source) => {
        const canvas = ref.current;
        if (!source || !canvas) return setStatus("Preview unavailable");
        canvas.width = source.width;
        canvas.height = source.height;
        canvas.getContext("2d")!.drawImage(source, 0, 0);
        setStatus("");
      }),
    [page, large],
  );
  return (
    <>
      {status}
      <canvas
        hidden={!!status}
        ref={ref}
        className="max-h-full max-w-full bg-white shadow-md"
      />
    </>
  );
}

export function Preview({
  pages,
  index = 0,
  name,
}: {
  pages: Page[];
  index?: number;
  name?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const page = pages[index]!;
  const enlarged = at === null ? null : pages[at];
  return (
    <>
      <button
        className="thumbnail"
        aria-label={"Preview page " + (index + 1) + (name ? " of " + name : "")}
        onClick={() => {
          setAt(index);
          dialog.current?.showModal();
        }}
      >
        <Canvas key={page.id + page.rotation} page={page} />
      </button>
      <dialog
        className="m-auto rounded-xl bg-slate-100 p-3 backdrop:bg-black/60"
        aria-label={name || "Page preview"}
        ref={dialog}
        onClose={() => setAt(null)}
      >
        {enlarged && at !== null && (
          <>
            <div className="flex h-[72dvh] w-[min(80vw,800px)] items-center justify-center">
              <Canvas
                large
                key={enlarged.id + enlarged.rotation}
                page={enlarged}
              />
            </div>
            <div className="bar mt-3">
              <button disabled={!at} onClick={() => setAt(at - 1)}>
                Previous
              </button>
              {at + 1} / {pages.length}
              <button
                disabled={at === pages.length - 1}
                onClick={() => setAt(at + 1)}
              >
                Next
              </button>
              <button onClick={() => dialog.current?.close()}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
