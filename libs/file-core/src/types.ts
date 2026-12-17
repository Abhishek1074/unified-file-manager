export type FileKind =
  | "image"
  | "video"
  | "audio"
  | "document"
  | "spreadsheet"
  | "presentation"
  | "design"
  | "archive"
  | "other";

export interface FileItem {
  id: string;
  sourceId: string;
  folderId: string | null;
  name: string;
  kind: FileKind;
  mimeType: string;
  size: number;
  createdAt: string;
  updatedAt: string;
  owner: string;
  tags: string[];
  thumbnailUrl?: string;
  url?: string;
  width?: number;
  height?: number;
}

export interface FolderItem {
  id: string;
  sourceId: string;
  parentId: string | null;
  name: string;
}

export type SortField = "name" | "updatedAt" | "size";

export interface FileQuery {
  folderId?: string | null;
  /** search the whole source instead of a single folder */
  recursive?: boolean;
  search?: string;
  kinds?: FileKind[];
  tags?: string[];
  sortBy?: SortField;
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SourceCapabilities {
  upload: boolean;
  delete: boolean;
  rename: boolean;
}

/**
 * Anything that can hold files (an S3 bucket, a shared drive, a DAM...)
 * implements this so the UI never has to care where a file lives.
 */
export interface StorageAdapter {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly capabilities: SourceCapabilities;

  listFolders(parentId: string | null): Promise<FolderItem[]>;
  getFolderPath(folderId: string | null): Promise<FolderItem[]>;
  listFiles(query: FileQuery): Promise<Page<FileItem>>;
  getFile(id: string): Promise<FileItem | null>;
  upload?(file: File, folderId: string | null): Promise<FileItem>;
  remove?(id: string): Promise<void>;
  rename?(id: string, name: string): Promise<FileItem>;
}

export interface SourceInfo {
  id: string;
  label: string;
  description?: string;
  capabilities: SourceCapabilities;
}
