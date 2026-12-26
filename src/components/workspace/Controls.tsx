import { edit, insertBlank, type Store, type Mode } from "@/store/workspace";

export function Split({ store }: { store: Store }) {
  const mode = store((s) => s.mode);
  const ranges = store((s) => s.ranges);
  const separate = store((s) => s.separate);
  return (
    <>
      <label>
        Split mode
        <select
          value={mode}
          onChange={(e) =>
            store.setState({
              mode: e.target.value as Mode,
              selectedPageIds: [],
            })
          }
        >
          <option value="ranges">Custom page ranges</option>
          <option value="every">Extract every page (ZIP)</option>
          <option value="extract">Extract selected pages</option>
          <option value="remove">Remove selected pages</option>
        </select>
      </label>
      {mode === "ranges" && (
        <>
          <label>
            Page ranges
            <input
              placeholder="1-3, 5, 8-10"
              value={ranges}
              onChange={(e) => store.setState({ ranges: e.target.value })}
            />
          </label>
          <small>Pages follow your range order. Repeats count only once.</small>
          <label>
            <input
              type="checkbox"
              checked={separate}
              onChange={(e) => store.setState({ separate: e.target.checked })}
            />{" "}
            Separate PDF per range
          </label>
        </>
      )}
    </>
  );
}

export function Organize({ store }: { store: Store }) {
  const pages = store((s) => s.pages);
  const selected = store((s) => s.selectedPageIds);
  const angle = store((s) => s.angle);
  const size = store((s) => s.size);
  const orientation = store((s) => s.orientation);
  const position = store((s) => s.position);
  const removed = pages.filter((p) => p.deletedFlag);
  const live = pages.filter((p) => !p.deletedFlag);
  const edge = ["beginning", "end"].includes(position);
  return (
    <>
      <label>
        Clockwise rotation
        <select
          value={angle}
          onChange={(e) => store.setState({ angle: Number(e.target.value) })}
        >
          {[90, 180, 270].map((n) => (
            <option key={n} value={n}>
              {n}°
            </option>
          ))}
        </select>
      </label>
      <div className="bar">
        <button
          disabled={!selected.length}
          onClick={() => edit(store, selected, "rotate")}
        >
          Rotate selected
        </button>
        <button
          disabled={!live.length}
          onClick={() =>
            edit(
              store,
              live.map((p) => p.id),
              "rotate",
            )
          }
        >
          Rotate all
        </button>
      </div>
      <button
        disabled={!selected.length}
        onClick={() => edit(store, selected, "delete")}
      >
        Delete selected
      </button>
      {!!removed.length && (
        <details>
          <summary>Deleted pages ({removed.length})</summary>
          <button
            onClick={() =>
              edit(
                store,
                removed.map((p) => p.id),
                "restore",
              )
            }
          >
            Restore all
          </button>
          <div className="max-h-36 overflow-auto">
            {removed.map((p) => (
              <button key={p.id} onClick={() => edit(store, [p.id], "restore")}>
                Restore{" "}
                {p.isBlank
                  ? "blank at " + (pages.indexOf(p) + 1)
                  : "original page " + (p.sourcePageIndex! + 1)}
              </button>
            ))}
          </div>
        </details>
      )}
      <hr className="border-slate-200" />
      <strong>Insert blank page</strong>
      <select
        aria-label="Position"
        value={position}
        onChange={(e) => store.setState({ position: e.target.value })}
      >
        <option value="before">Before selected page</option>
        <option value="after">After selected page</option>
        <option value="beginning">At beginning</option>
        <option value="end">At end</option>
      </select>
      <div className="flex gap-2">
        <select
          aria-label="Page size"
          value={size}
          onChange={(e) => store.setState({ size: e.target.value })}
        >
          <option>Match adjacent</option>
          <option>A4</option>
          <option>Letter</option>
        </select>
        <select
          aria-label="Orientation"
          value={orientation}
          onChange={(e) => store.setState({ orientation: e.target.value })}
        >
          <option>Match</option>
          <option>Portrait</option>
          <option>Landscape</option>
        </select>
      </div>
      {!edge && selected.length !== 1 && (
        <small>Select one page or choose beginning or end.</small>
      )}
      <button
        disabled={!edge && selected.length !== 1}
        onClick={() => insertBlank(store)}
      >
        Insert blank page
      </button>
      <button
        onClick={() =>
          store.setState({
            pages: store.getState().original,
            selectedPageIds: [],
          })
        }
      >
        Reset changes
      </button>
    </>
  );
}
