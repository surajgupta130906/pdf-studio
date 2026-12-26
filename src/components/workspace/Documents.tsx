import { useMemo } from "react";
import type { Upload } from "@/hooks/useFileUpload";
import { formatFileSize } from "@/lib/utils/formatters";
import { Grid } from "./Grid";
import { Preview } from "./Preview";

export function Documents({ upload }: { upload: Upload }) {
  const { store, documents, remove, add } = upload;
  const pages = store((s) => s.pages);
  const byFile = useMemo(
    () => Map.groupBy(pages, (p) => p.sourceFileId),
    [pages],
  );
  return (
    <Grid store={store} ids={documents.map((d) => d.id)}>
      {(index) => {
        const doc = documents[index]!;
        return (
          <>
            <Preview name={doc.name} pages={byFile.get(doc.id)!} />
            <strong className="w-full truncate text-center" title={doc.name}>
              {doc.name}
            </strong>
            <span>
              {doc.pageCount} {doc.pageCount === 1 ? "page" : "pages"} ·{" "}
              {formatFileSize(doc.size)}
            </span>
            <div className="bar">
              <label className="picker">
                Replace
                <input
                  className="sr-only"
                  type="file"
                  aria-label={"Replace " + doc.name}
                  accept=".pdf,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void add([file], doc.id);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                aria-label={"Remove " + doc.name}
                onClick={() => remove(doc.id)}
              >
                Remove
              </button>
            </div>
          </>
        );
      }}
    </Grid>
  );
}
