import type { PDFPageState } from "./page";

export type Operation =
  | "INSPECT_PDF"
  | "MERGE_PDF"
  | "SPLIT_PDF"
  | "EXTRACT_PAGES"
  | "REMOVE_PAGES"
  | "ORGANIZE_PDF";
export interface Plan {
  type: Operation;
  pages: PDFPageState[];
  groups: number[][];
  name: string;
  zip: boolean;
}
export interface WorkerRequest extends Plan {
  jobId: string;
  documents: { id: string; buffer: ArrayBuffer }[];
}
export type WorkerResponse = { jobId: string } & (
  | { type: "STARTED" | "CANCELLED" }
  | { type: "PROGRESS"; done: number; total: number; step: string }
  | { type: "ERROR"; message: string }
  | {
      type: "SUCCESS";
      pageCount: number;
      fileCount: number;
      buffer?: ArrayBuffer;
    }
);
