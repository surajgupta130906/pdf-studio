import { useRef, useState, useEffect, type ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { ArrowLeft, ArrowRight, GripVertical } from "lucide-react";
import { reorder, type Store } from "@/store/workspace";

function Card({
  id,
  index,
  count,
  store,
  children,
}: {
  id: string;
  index: number;
  count: number;
  store: Store;
  children: ReactNode;
}) {
  const disabled = store.getState().activeTool === "split";
  const {
    setNodeRef: dragRef,
    attributes,
    listeners,
  } = useDraggable({ id, disabled });
  const { setNodeRef: dropRef, isOver } = useDroppable({ id, disabled });
  return (
    <article ref={dropRef} className="sheet" data-over={isOver}>
      {!disabled && (
        <div className="bar" ref={dragRef}>
          <button
            title="Move earlier"
            aria-label={"Move item " + (index + 1) + " earlier"}
            disabled={!index}
            onClick={() => reorder(store, index, index - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            {...attributes}
            {...listeners}
            aria-label={"Drag item " + (index + 1)}
            className="touch-none cursor-grab"
          >
            <GripVertical />
            {index + 1}
          </button>
          <button
            title="Move later"
            aria-label={"Move item " + (index + 1) + " later"}
            disabled={index === count - 1}
            onClick={() => reorder(store, index, index + 1)}
          >
            <ArrowRight />
          </button>
        </div>
      )}
      {children}
    </article>
  );
}

export function Grid({
  store,
  ids,
  children,
}: {
  store: Store;
  ids: string[];
  children: (index: number) => ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(1);
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setCols(Math.max(1, Math.floor(entry!.contentRect.width / 205))),
    );
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  const height = { merge: 340, split: 242, organize: 320 }[
    store.getState().activeTool!
  ];
  // eslint-disable-next-line react-hooks/incompatible-library
  const rows = useVirtualizer({
    count: Math.ceil(ids.length / cols),
    getScrollElement: () => box.current,
    estimateSize: () => height,
    overscan: 1,
  });
  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={(e) => setActive(String(e.active.id))}
      onDragCancel={() => setActive("")}
      onDragEnd={({ active, over }) => {
        setActive("");
        if (over)
          reorder(
            store,
            ids.indexOf(String(active.id)),
            ids.indexOf(String(over.id)),
          );
      }}
    >
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label="Scrollable previews"
        style={{ height: ids.length ? rows.getTotalSize() : 96 }}
        className="max-h-[clamp(345px,65dvh,850px)] overflow-auto rounded-xl bg-slate-100"
      >
        {!ids.length && (
          <p className="p-5">Restore a page or insert a blank to continue.</p>
        )}
        <div className="relative" style={{ height: rows.getTotalSize() }}>
          {rows.getVirtualItems().map((row) => (
            <div
              key={row.key}
              className="absolute top-0 grid w-full gap-2 p-1.5"
              style={{
                height,
                transform: "translateY(" + row.start + "px)",
                gridTemplateColumns: "repeat(" + cols + ",minmax(0,1fr))",
              }}
            >
              {ids
                .slice(row.index * cols, (row.index + 1) * cols)
                .map((id, i) => {
                  const index = row.index * cols + i;
                  return (
                    <Card
                      key={id}
                      id={id}
                      store={store}
                      count={ids.length}
                      index={index}
                    >
                      {children(index)}
                    </Card>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
      <DragOverlay>
        {active && (
          <div className="rounded-lg bg-slate-800 p-2 text-center text-white">
            Moving #{ids.indexOf(active) + 1}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
