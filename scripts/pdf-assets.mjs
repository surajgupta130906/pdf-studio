import { cpSync, mkdirSync } from "node:fs";

mkdirSync("public/pdfjs", { recursive: true });
for (const asset of [
  "build/pdf.worker.min.mjs",
  "build/pdf.renderer.min.mjs",
  "standard_fonts",
  "wasm",
  "iccs",
  "cmaps",
  "LICENSE",
]) {
  cpSync("node_modules/pdfjs-dist/" + asset, "public/pdfjs/" + asset, {
    recursive: true,
  });
}
