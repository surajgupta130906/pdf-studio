import { create } from "zustand";
import { arrayMove } from "@dnd-kit/sortable";
import type { WorkspaceState } from "@/types/workspace";
import type { PDFTool } from "@/types/tools";
import type { PDFPageState as Page, Rotation } from "@/types/page";
import { generateId } from "@/lib/utils/fileUtils";

export type Mode = "ranges" | "every" | "extract" | "remove";
export const turn = (n: number) => ((n + 360) % 360) as Rotation;

export function createWorkspace(tool: PDFTool) {
  const initial: WorkspaceState = {
    documents: [],
    pages: [],
    selectedPageIds: [],
    activeTool: tool,
    status: "idle",
    progress: 0,
    error: null,
  };
  const defaults = {
    ...initial,
    original: [] as Page[],
    mode: "ranges" as Mode,
    ranges: "",
    separate: false,
    filename: {
      merge: "merged-document",
      split: "document",
      organize: "organized-document",
    }[tool],
    step: "",
    angle: 90,
    position: "after",
    size: "Match adjacent",
    orientation: "Match",
  };
  return create<typeof defaults>(() => defaults);
}
export type Store = ReturnType<typeof createWorkspace>;
export type State = ReturnType<Store["getState"]>;

export function reorder(store: Store, from: number, to: number) {
  const { documents, pages, activeTool } = store.getState();
  if (from === to || from < 0 || to < 0) return;
  if (activeTool === "merge") {
    store.setState({
      documents: arrayMove(documents, from, to).map((d, order) => ({
        ...d,
        order,
      })),
    });
  } else {
    const visible = arrayMove(
      pages.filter((p) => !p.deletedFlag),
      from,
      to,
    );
    let i = 0;
    store.setState({
      pages: pages.map((p) => (p.deletedFlag ? p : visible[i++]!)),
    });
  }
}

export function edit(
  store: Store,
  ids: string[],
  action: "rotate" | "delete" | "restore",
) {
  const targets = new Set(ids);
  store.setState(({ pages, selectedPageIds, angle }) => ({
    pages: pages.map((p) =>
      !targets.has(p.id)
        ? p
        : action === "rotate"
          ? { ...p, rotation: turn(p.rotation + angle) }
          : { ...p, deletedFlag: action === "delete" },
    ),
    selectedPageIds:
      action === "delete"
        ? selectedPageIds.filter((id) => !targets.has(id))
        : selectedPageIds,
  }));
}

export function insertBlank(store: Store) {
  const { pages, selectedPageIds, position, size, orientation } =
    store.getState();
  const edge = position === "beginning" || position === "end";
  const live = pages.filter((p) => !p.deletedFlag);
  const neighbor = edge
    ? live.at(position === "beginning" ? 0 : -1)
    : live.find((p) => p.id === selectedPageIds[0]);
  const at = !neighbor
    ? pages.length
    : pages.indexOf(neighbor) +
      Number(position === "end" || position === "after");
  const landscape =
    orientation === "Match" && neighbor
      ? neighbor.width > neighbor.height !==
        !!((neighbor.originalRotation + neighbor.rotation) % 180)
      : orientation === "Landscape";
  let [width, height] =
    size === "Letter"
      ? ([612, 792] as const)
      : size === "A4" || !neighbor
        ? ([595.28, 841.89] as const)
        : ([neighbor.width, neighbor.height] as const);
  if (width > height !== landscape) [width, height] = [height, width];
  const blank: Page = {
    id: generateId("blank"),
    sourceFileId: null,
    sourcePageIndex: null,
    width,
    height,
    isBlank: true,
    deletedFlag: false,
    rotation: 0,
    originalRotation: 0,
  };
  store.setState({
    pages: [...pages.slice(0, at), blank, ...pages.slice(at)],
    selectedPageIds: [blank.id],
  });
}
