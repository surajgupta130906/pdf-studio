import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { RotateCw, Trash2 } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import type { Upload } from "@/hooks/useFileUpload";
import type { ToolConfig } from "@/types/tools";
import { edit, type Store } from "@/store/workspace";
import { calculateTotalSize } from "@/lib/utils/fileUtils";
import { formatFileSize } from "@/lib/utils/formatters";
import { makePlan } from "@/lib/pdf/plan";
import { run } from "@/lib/pdf/engine";
import { FileDropzone } from "../uploader/FileDropzone";
import { Documents } from "./Documents";
import { Grid } from "./Grid";
import { Preview } from "./Preview";
import { Organize, Split } from "./Controls";
import { Output, type Result } from "./Output";

function Pages({ store }: { store: Store }) {
  const pages = store(useShallow((s) => s.pages.filter((p) => !p.deletedFlag)));
  const ids = useMemo(() => pages.map((p) => p.id), [pages]);
  const selected = store((s) => s.selectedPageIds);
  const organize = store((s) => s.activeTool === "organize");
  const selectable = store(
    (s) => organize || ["extract", "remove"].includes(s.mode),
  );
  const angle = store((s) => s.angle);
  return (
    <>
      {selectable && (
        <div className="bar mb-2">
          <button onClick={() => store.setState({ selectedPageIds: ids })}>
            Select all
          </button>
          <button onClick={() => store.setState({ selectedPageIds: [] })}>
            Deselect all
          </button>
          <span aria-live="polite">{selected.length} selected</span>
        </div>
      )}
      <Grid store={store} ids={ids}>
        {(i) => {
          const p = pages[i]!;
          const checked = selected.includes(p.id);
          return (
            <>
              <Preview pages={pages} index={i} />
              <label>
                {selectable && (
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      store.setState({
                        selectedPageIds: checked
                          ? selected.filter((id) => id !== p.id)
                          : [...selected, p.id],
                      })
                    }
                  />
                )}{" "}
                Page {i + 1}
                {p.isBlank && " · Blank"}
              </label>
              {organize && (
                <div className="bar">
                  <button
                    title={"Rotate page " + (i + 1)}
                    aria-label={
                      "Rotate page " + (i + 1) + " by " + angle + " degrees"
                    }
                    onClick={() => edit(store, [p.id], "rotate")}
                  >
                    <RotateCw />
                    {angle}°
                  </button>
                  <button
                    title={"Delete page " + (i + 1)}
                    aria-label={"Delete page " + (i + 1)}
                    onClick={() => edit(store, [p.id], "delete")}
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </>
          );
        }}
      </Grid>
    </>
  );
}

function Action({
  store,
  submit,
  title,
}: {
  store: Store;
  submit: (plan: ReturnType<typeof makePlan>) => void;
  title: string;
}) {
  const state = store();
  let plan, issue;
  try {
    plan = makePlan(state);
  } catch (e) {
    issue = (e as Error).message;
  }
  const valid = plan;
  return (
    <>
      <label>
        Output filename ({valid?.zip ? ".zip" : ".pdf"})
        <input
          value={state.filename}
          maxLength={160}
          onChange={(e) => store.setState({ filename: e.target.value })}
        />
      </label>
      {state.activeTool === "split" &&
      state.mode === "ranges" &&
      !state.ranges &&
      !state.error ? (
        <small>Enter a range to enable export.</small>
      ) : (
        (state.error || issue) && (
          <p role="alert" className="text-red-700">
            {state.error || issue}
          </p>
        )
      )}
      <button
        className="primary"
        disabled={!valid}
        onClick={() => valid && submit(valid)}
      >
        {title}
      </button>
    </>
  );
}

export function Studio({ upload, tool }: { upload: Upload; tool: ToolConfig }) {
  const { store, documents, busy, reset, add } = upload;
  const processing = store((s) => s.status === "processing");
  const allPages = store((s) => s.pages);
  const count = useMemo(
    () => allPages.filter((p) => !p.deletedFlag).length,
    [allPages],
  );
  const [result, setResult] = useState<Result | null>(null);
  const cancel = useRef<(() => void) | null>(null);
  const mode = store((s) => s.mode);
  const title =
    tool.id === "organize"
      ? "Export PDF"
      : tool.id === "split"
        ? {
            ranges: "Split PDF",
            every: "Extract every page",
            extract: "Export selected pages",
            remove: "Export remaining pages",
          }[mode]
        : tool.title;
  useEffect(() => () => cancel.current?.(), []);
  function submit(plan: ReturnType<typeof makePlan>) {
    if (store.getState().status !== "ready") return;
    store.setState({
      status: "processing",
      step: "Reading files…",
      progress: 0,
      error: null,
    });
    cancel.current = run(plan, documents, (message) => {
      if (message.type === "STARTED") store.setState({ step: "Opening PDFs…" });
      if (message.type === "PROGRESS")
        store.setState({
          progress: (100 * message.done) / message.total,
          step: message.step + " · " + message.done + " / " + message.total,
        });
      if (message.type === "ERROR")
        store.setState({ status: "ready", error: message.message });
      if (message.type === "CANCELLED")
        store.setState({ status: "ready", progress: 0 });
      if (message.type === "SUCCESS" && message.buffer) {
        const blob = new Blob([message.buffer], {
          type: plan.zip ? "application/zip" : "application/pdf",
        });
        setResult({
          blob,
          name: plan.name + (plan.zip ? ".zip" : ".pdf"),
          pageCount: message.pageCount,
          fileCount: message.fileCount,
        });
        store.setState({ status: "completed" });
      }
    });
    window.scrollTo(0, 0);
  }
  return (
    <div
      className="studio"
      style={{ "--accent": tool.accentColor } as CSSProperties}
    >
      <h1 className="mb-3 text-2xl font-semibold">{tool.title}</h1>
      {processing || result ? (
        <Output
          store={store}
          result={result}
          title={title}
          cancel={() => cancel.current?.()}
          back={() => {
            setResult(null);
            store.setState({ status: "ready" });
          }}
          reset={reset}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_315px]">
          <div className="min-w-0">
            <FileDropzone
              compact
              tool={tool}
              allowMultiple={tool.multipleFiles}
              onFilesSelected={(files) => void add(files)}
              isValidating={busy}
            />
            <div inert={busy} className="mt-3">
              {tool.multipleFiles ? (
                <Documents upload={upload} />
              ) : (
                <Pages store={store} />
              )}
            </div>
          </div>
          <aside inert={busy} className="panel min-w-0">
            {!tool.multipleFiles && (
              <strong className="truncate" title={documents[0]!.name}>
                {documents[0]!.name}
              </strong>
            )}
            <div className="bar">
              <span role="status">
                {documents.length} {documents.length === 1 ? "PDF" : "PDFs"} ·{" "}
                {count} {count === 1 ? "page" : "pages"} ·{" "}
                {formatFileSize(calculateTotalSize(documents))}
              </span>
              <button onClick={reset}>
                {tool.multipleFiles ? "Clear all" : "Remove"}
              </button>
            </div>
            {tool.id === "split" && <Split store={store} />}
            {tool.id === "organize" && <Organize store={store} />}
            <Action title={title} store={store} submit={submit} />
          </aside>
        </div>
      )}
    </div>
  );
}
