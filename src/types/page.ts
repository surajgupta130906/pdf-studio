export type Rotation = 0 | 90 | 180 | 270;

export interface PDFPageState {
  id: string;
  sourceFileId: string | null;
  sourcePageIndex: number | null;
  rotation: Rotation;
  originalRotation: Rotation;
  deletedFlag: boolean;
  isBlank: boolean;
  width: number;
  height: number;
}
