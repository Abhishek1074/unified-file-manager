import { kindOf } from "../mime";
import { applyQuery } from "../query";
import type { FileItem, FileQuery, FolderItem, Page, SourceCapabilities, StorageAdapter } from "../types";

export interface MemoryAdapterOptions {
  id: string;
  label: string;
  description?: string;
  capabilities?: Partial<SourceCapabilities>;
  folders?: FolderItem[];
  files?: FileItem[];
  /** fake network delay in ms, handy for seeing loading states */
  latency?: number;
}

const wait = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

let counter = 0;
const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}`;

/** In-memory storage source. Used for the demos and tests. */
export class MemoryAdapter implements StorageAdapter {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly capabilities: SourceCapabilities;
  private folders: FolderItem[];
  private files: FileItem[];
  private latency: number;

  constructor(opts: MemoryAdapterOptions) {
    this.id = opts.id;
    this.label = opts.label;
    this.description = opts.description;
    this.capabilities = { upload: true, delete: true, rename: true, ...opts.capabilities };
    this.folders = opts.folders ?? [];
    this.files = opts.files ?? [];
    this.latency = opts.latency ?? 0;
  }

  async listFolders(parentId: string | null): Promise<FolderItem[]> {
    await wait(this.latency / 2);
    return this.folders.filter((f) => f.parentId === parentId).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getFolderPath(folderId: string | null): Promise<FolderItem[]> {
    const path: FolderItem[] = [];
    let current = this.folders.find((f) => f.id === folderId);
    while (current) {
      path.unshift(current);
      current = this.folders.find((f) => f.id === current!.parentId);
    }
    return path;
  }

  async listFiles(query: FileQuery): Promise<Page<FileItem>> {
    await wait(this.latency);
    return applyQuery(this.files, query);
  }

  async getFile(id: string): Promise<FileItem | null> {
    return this.files.find((f) => f.id === id) ?? null;
  }

  async upload(file: File, folderId: string | null): Promise<FileItem> {
    await wait(this.latency * 2);
    const now = new Date().toISOString();
    const kind = kindOf(file.name, file.type);
    const url = typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : undefined;
    const item: FileItem = {
      id: uid(this.id),
      sourceId: this.id,
      folderId,
      name: file.name,
      kind,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      createdAt: now,
      updatedAt: now,
      owner: "You",
      tags: ["uploaded"],
      url,
      thumbnailUrl: kind === "image" ? url : undefined,
    };
    this.files.push(item);
    return item;
  }

  async remove(id: string): Promise<void> {
    await wait(this.latency);
    this.files = this.files.filter((f) => f.id !== id);
  }

  async rename(id: string, name: string): Promise<FileItem> {
    await wait(this.latency);
    const file = this.files.find((f) => f.id === id);
    if (!file) throw new Error("File not found");
    Object.assign(file, { name, kind: kindOf(name, file.mimeType), updatedAt: new Date().toISOString() });
    return file;
  }
}
