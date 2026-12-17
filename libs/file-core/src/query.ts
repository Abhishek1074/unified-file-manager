import type { FileItem, FileQuery, Page } from "./types";

export const DEFAULT_PAGE_SIZE = 50;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** Filter + sort + paginate an in-memory list. Adapters without server side querying can reuse this. */
export function applyQuery(files: FileItem[], query: FileQuery = {}): Page<FileItem> {
  const { search, kinds, tags, sortBy = "name", sortDir = "asc", page = 1, pageSize = DEFAULT_PAGE_SIZE } = query;
  const needle = search?.trim().toLowerCase();

  let result = files.filter((f) => {
    if (!query.recursive && query.folderId !== undefined && f.folderId !== query.folderId) return false;
    if (kinds?.length && !kinds.includes(f.kind)) return false;
    if (tags?.length && !tags.every((t) => f.tags.includes(t))) return false;
    if (needle && !f.name.toLowerCase().includes(needle) && !f.tags.some((t) => t.toLowerCase().includes(needle))) {
      return false;
    }
    return true;
  });

  const dir = sortDir === "asc" ? 1 : -1;
  result = result.sort((a, b) => {
    switch (sortBy) {
      case "size":
        return (a.size - b.size) * dir;
      case "updatedAt":
        return (Date.parse(a.updatedAt) - Date.parse(b.updatedAt)) * dir;
      default:
        return collator.compare(a.name, b.name) * dir;
    }
  });

  const start = (Math.max(page, 1) - 1) * pageSize;
  return { items: result.slice(start, start + pageSize), total: result.length, page: Math.max(page, 1), pageSize };
}
