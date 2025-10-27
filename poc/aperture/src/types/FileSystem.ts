export interface FileSystemNode {
  path: string;
  label: string;
  type: "file" | "directory";
  children?: FileSystemNode[];
}

export type FileUpdatePayload =
  | { type: "add"; path: string; offset: number; content: string }
  | { type: "remove"; path: string; startOffset: number; endOffset: number };
