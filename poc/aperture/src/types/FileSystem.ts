export interface FileSystemNode {
  path: string;
  name: string;
  type: 'file' | 'directory';
  children?: FileSystemNode[];
}