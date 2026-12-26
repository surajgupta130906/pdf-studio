export type PDFTool = "merge" | "split" | "organize";

export interface ToolConfig {
  id: PDFTool;
  title: string;
  shortTitle: string;
  description: string;
  route: `/${string}`;
  accentColor: string;
  accentHoverColor: string;
  softBackground: string;
  borderColor: string;
  multipleFiles: boolean;
  pageHeading: string;
  pageDescription: string;
  primaryButtonLabel: string;
  dropzonePrompt: string;
  dragActivePrompt: string;
}
