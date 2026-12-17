import { applyQuery } from "./query";
import type { FileItem, FileQuery, FolderItem, Page, SourceInfo, StorageAdapter } from "./types";

/**
 * Single entry point the UI talks to. Sources are registered once and
 * everything else (listing, search across sources, uploads) goes through here.
 */
export class FileService {
  private adapters = new Map<string, StorageAdapter>();

  constructor(adapters: StorageAdapter[] = []) {
    adapters.forEach((a) => this.register(a));
  }

  register(adapter: StorageAdapter): this {
    if (this.adapters.has(adapter.id)) throw new Error(`Source "${adapter.id}" is already registered`);
    this.adapters.set(adapter.id, adapter);
    return this;
  }

  sources(ids?: string[]): SourceInfo[] {
    return [...this.adapters.values()]
      .filter((a) => !ids?.length || ids.includes(a.id))
      .map(({ id, label, description, capabilities }) => ({ id, label, description, capabilities }));
  }

  private adapter(sourceId: string): StorageAdapter {
    const a = this.adapters.get(sourceId);
    if (!a) throw new Error(`Unknown source "${sourceId}"`);
    return a;
  }

  listFolders(sourceId: string, parentId: string | null): Promise<FolderItem[]> {
    return this.adapter(sourceId).listFolders(parentId);
  }

  getFolderPath(sourceId: string, folderId: string | null): Promise<FolderItem[]> {
    return this.adapter(sourceId).getFolderPath(folderId);
  }

  listFiles(sourceId: string, query: FileQuery): Promise<Page<FileItem>> {
    return this.adapter(sourceId).listFiles(query);
  }

  getFile(sourceId: string, id: string): Promise<FileItem | null> {
    return this.adapter(sourceId).getFile(id);
  }

  /**
   * Federated search: query every source in parallel and merge.
   * A source that fails doesn't break the whole search, it's reported in `errors`.
   */
  async searchAll(
    query: Omit<FileQuery, "folderId" | "recursive">,
    sourceIds?: string[]
  ): Promise<Page<FileItem> & { errors: { sourceId: string; message: string }[] }> {
    const targets = sourceIds?.length ? sourceIds : [...this.adapters.keys()];
    const { page = 1, pageSize = 50 } = query;

    const settled = await Promise.allSettled(
      targets.map((id) => this.adapter(id).listFiles({ ...query, recursive: true, page: 1, pageSize: page * pageSize }))
    );

    const all: FileItem[] = [];
    const errors: { sourceId: string; message: string }[] = [];
    settled.forEach((r, i) => {
      if (r.status === "fulfilled") all.push(...r.value.items);
      else errors.push({ sourceId: targets[i], message: String(r.reason?.message ?? r.reason) });
    });

    // re-sort the merged list (search inside each source was already applied)
    const merged = applyQuery(all, { sortBy: query.sortBy, sortDir: query.sortDir, page, pageSize, recursive: true });
    return { ...merged, errors };
  }

  upload(sourceId: string, file: File, folderId: string | null): Promise<FileItem> {
    const a = this.adapter(sourceId);
    if (!a.capabilities.upload || !a.upload) throw new Error(`${a.label} is read only`);
    return a.upload(file, folderId);
  }

  remove(sourceId: string, id: string): Promise<void> {
    const a = this.adapter(sourceId);
    if (!a.capabilities.delete || !a.remove) throw new Error(`Can't delete files in ${a.label}`);
    return a.remove(id);
  }

  rename(sourceId: string, id: string, name: string): Promise<FileItem> {
    const a = this.adapter(sourceId);
    if (!a.capabilities.rename || !a.rename) throw new Error(`Can't rename files in ${a.label}`);
    return a.rename(id, name);
  }
}
