import { handles, thumbnails } from "./reader";
import type { PDFPageState as Page } from "@/types/page";

let running = 0;
const queue = new Set<() => void>();
function pump() {
  while (running < 2 && queue.size) {
    const next = queue.values().next().value!;
    queue.delete(next);
    next();
  }
}

export function render(
  page: Page,
  large: boolean,
  done: (canvas: HTMLCanvasElement | null) => void,
) {
  let cancelled = false;
  let cancelTask: (() => void) | undefined;
  const key = page.id + ":" + page.rotation;
  async function paint() {
    const cached = thumbnails.get(key);
    if (!large && cached) {
      thumbnails.delete(key);
      thumbnails.set(key, cached);
      return cached;
    }
    const canvas = document.createElement("canvas");
    const pdf = handles.get(page.sourceFileId ?? "");
    const source = await pdf?.getPage((page.sourcePageIndex ?? 0) + 1);
    if (cancelled) return null;
    const rotation = (page.originalRotation + page.rotation) % 360;
    const scale = (large ? 1400 : 320) / Math.max(page.width, page.height);
    const viewport = source?.getViewport({ scale, rotation });
    canvas.width = Math.ceil(
      viewport?.width ?? scale * (rotation % 180 ? page.height : page.width),
    );
    canvas.height = Math.ceil(
      viewport?.height ?? scale * (rotation % 180 ? page.width : page.height),
    );
    if (source && viewport) {
      const task = source.render({ canvas, viewport });
      cancelTask = () => task.cancel();
      try {
        await task.promise;
      } finally {
        source.cleanup();
      }
    } else if (!page.isBlank) return null;
    if (!large && !cancelled && source) {
      if (thumbnails.size >= 32)
        thumbnails.delete(thumbnails.keys().next().value!);
      thumbnails.set(key, canvas);
    }
    return canvas;
  }
  function run() {
    running++;
    paint()
      .catch(() => null)
      .then((canvas) => {
        if (!cancelled) done(canvas);
      })
      .finally(() => {
        running--;
        pump();
      });
  }
  queue.add(run);
  pump();
  return () => {
    cancelled = true;
    queue.delete(run);
    cancelTask?.();
  };
}
