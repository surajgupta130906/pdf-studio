import type { PDFTool, ToolConfig } from "@/types/tools";

export const TOOLS: readonly ToolConfig[] = [
  {
    id: "merge",
    title: "Merge PDF",
    shortTitle: "Merge PDF",
    description:
      "Combine multiple PDF files into one organized document in your preferred order.",
    route: "/merge-pdf",
    accentColor: "#E5323E",
    accentHoverColor: "#C92532",
    softBackground: "#FFF1F2",
    borderColor: "#FECDD3",
    multipleFiles: true,
    pageHeading: "Merge PDF files",
    pageDescription: "Combine multiple PDF documents in your preferred order.",
    primaryButtonLabel: "Select PDF files",
    dropzonePrompt: "Drag and drop your PDF files here",
    dragActivePrompt: "Drop your PDF files here",
  },
  {
    id: "split",
    title: "Split PDF",
    shortTitle: "Split PDF",
    description:
      "Extract selected pages or divide a PDF into multiple separate documents.",
    route: "/split-pdf",
    accentColor: "#EA780C",
    accentHoverColor: "#C86407",
    softBackground: "#FFF7ED",
    borderColor: "#FED7AA",
    multipleFiles: false,
    pageHeading: "Split PDF",
    pageDescription:
      "Extract specific pages or divide your PDF into separate documents.",
    primaryButtonLabel: "Select PDF file",
    dropzonePrompt: "Drag and drop your PDF file here",
    dragActivePrompt: "Drop your PDF file here",
  },
  {
    id: "organize",
    title: "Organize PDF",
    shortTitle: "Organize PDF",
    description:
      "Rearrange, rotate, insert and remove PDF pages visually.",
    route: "/organize-pdf",
    accentColor: "#356AE6",
    accentHoverColor: "#2553C2",
    softBackground: "#EFF6FF",
    borderColor: "#BFDBFE",
    multipleFiles: false,
    pageHeading: "Organize PDF",
    pageDescription:
      "Rearrange, rotate, insert and remove PDF pages visually.",
    primaryButtonLabel: "Select PDF file",
    dropzonePrompt: "Drag and drop your PDF file here",
    dragActivePrompt: "Drop your PDF file here",
  },
] as const;

export const TOOLS_BY_ID: Record<PDFTool, ToolConfig> = TOOLS.reduce(
  (acc, tool) => {
    acc[tool.id] = tool;
    return acc;
  },
  {} as Record<PDFTool, ToolConfig>
);

export function getToolConfig(toolId: PDFTool): ToolConfig {
  return TOOLS_BY_ID[toolId];
}
