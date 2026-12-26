import type { State } from "@/store/workspace";
import type { Plan } from "@/types/worker";

export function parseRanges(text: string, count: number) {
  const used = new Set<number>();
  const groups: number[][] = [];
  for (const token of text.split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(token);
    if (!match)
      throw new Error(
        "Enter pages or ranges separated by commas, such as 1-3, 5.",
      );
    const start = Number(match[1]),
      end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > count)
      throw new Error("Use ascending ranges within pages 1–" + count + ".");
    const group: number[] = [];
    for (let n = start - 1; n < end; n++) {
      if (!used.has(n)) group.push(n);
      used.add(n);
    }
    if (group.length) groups.push(group);
  }
  return groups;
}

export function makePlan(s: State): Plan {
  const { activeTool, documents, mode, selectedPageIds, separate, ranges } = s;
  const name = s.filename
    .replace(/[<>:"/\\|?*]/g, "-")
    .trim()
    .replace(/\.(pdf|zip)$/i, "")
    .trim();
  if (!name || /^\.+$/.test(name)) throw new Error("Enter a filename.");
  const byFile = Map.groupBy(s.pages, (p) => p.sourceFileId);
  const pages =
    activeTool === "merge"
      ? documents.flatMap((d) => byFile.get(d.id) ?? [])
      : s.pages.filter((p) => !p.deletedFlag);
  const all = pages.map((_, i) => i);
  if (!all.length) throw new Error("Keep at least one page.");
  const base = { pages, name, groups: [all], zip: false };
  if (activeTool === "merge") {
    if (documents.length < 2)
      throw new Error("Add at least two PDFs to merge.");
    return { ...base, type: "MERGE_PDF" };
  }
  if (activeTool === "organize") return { ...base, type: "ORGANIZE_PDF" };
  if (mode === "ranges") {
    const groups = parseRanges(ranges, pages.length);
    return {
      ...base,
      type: "SPLIT_PDF",
      groups: separate ? groups : [groups.flat()],
      zip: separate && groups.length > 1,
    };
  }
  if (mode === "every")
    return {
      ...base,
      type: "EXTRACT_PAGES",
      groups: all.map((i) => [i]),
      zip: true,
    };
  const selected = new Set(selectedPageIds);
  if (!selected.size) throw new Error("Select pages to " + mode + ".");
  const indices = all.filter(
    (i) => selected.has(pages[i]!.id) === (mode === "extract"),
  );
  if (!indices.length) throw new Error("Keep at least one page.");
  return {
    ...base,
    type: mode === "extract" ? "EXTRACT_PAGES" : "REMOVE_PAGES",
    groups: [indices],
  };
}
