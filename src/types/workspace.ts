import type {
  OutputDocument,
  PDFDocumentState,
  ProcessingStatus,
} from "./document";
import type { PDFPageState } from "./page";
import type { PDFTool } from "./tools";

export interface WorkspaceState {
  documents: PDFDocumentState[];
  pages: PDFPageState[];
  selectedPageIds: string[];
  activeTool: PDFTool | null;
  status: ProcessingStatus;
  progress: number;
  error: string | null;
}

export interface ProcessingSuccessResult {
  status: "completed";
  tool: PDFTool;
  outputs: OutputDocument[];
  durationMs: number;
  inputTotalBytes: number;
  outputTotalBytes: number;
}

export interface ProcessingCancelledResult {
  status: "cancelled";
  tool: PDFTool;
  reason?: string;
}

export interface ProcessingErrorResult {
  status: "error";
  tool: PDFTool;
  error: string;
  code?: string;
}

export type ProcessingResult =
  | ProcessingSuccessResult
  | ProcessingCancelledResult
  | ProcessingErrorResult;
