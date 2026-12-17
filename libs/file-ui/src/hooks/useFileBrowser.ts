import { useCallback, useEffect, useMemo, useState } from "react";
import type { FileItem, FileKind, FolderItem, SortField } from "@ufm/file-core";
import { useFileService } from "../provider";
import type { PickerContextConfig } from "../picker-contexts";

export type ViewMode = "grid" | "list";
export type SearchScope = "folder" | "all";

interface Location {
  sourceId: string;
  folderId: string | null;
}

const storageKey = (ctx: string) => `ufm:last-location:${ctx}`;

function readLocation(ctx: string): Location | null {
  try {
    return JSON.parse(localStorage.getItem(storageKey(ctx)) ?? "null");
  } catch {
    return null;
  }
}

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/**
 * All the state behind <FileBrowser>: current source/folder, search, filters,
 * sorting and the loaded page of files. Remembers the last folder per context.
 */
export function useFileBrowser(config: PickerContextConfig) {
  const service = useFileService();
  const sources = useMemo(() => service.sources(config.sources), [service, config.sources]);

  const [location, setLocation] = useState<Location>(() => {
    const saved = readLocation(config.id);
    if (saved && sources.some((s) => s.id === saved.sourceId)) return saved;
    return { sourceId: config.defaultSource ?? sources[0]?.id, folderId: null };
  });

  const [search, setSearch] = useState("");
  const [scope, setScope] = useState<SearchScope>("folder");
  const [kinds, setKinds] = useState<FileKind[]>([]);
  const [sortBy, setSortBy] = useState<SortField>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [view, setView] = useState<ViewMode>(config.defaultView ?? "grid");
  const [page, setPage] = useState(1);

  const [files, setFiles] = useState<FileItem[]>([]);
  const [total, setTotal] = useState(0);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [path, setPath] = useState<FolderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [reloadKey, setReloadKey] = useState(0);

  const debouncedSearch = useDebounced(search.trim(), 250);
  const pageSize = 40;
  const searchingAll = scope === "all" && debouncedSearch.length > 0;

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(config.id), JSON.stringify(location));
    } catch {
      /* private mode etc. */
    }
  }, [config.id, location]);

  // reset to page 1 whenever what we're looking at changes
  useEffect(() => setPage(1), [location, debouncedSearch, scope, kinds, sortBy, sortDir]);

  // folders + breadcrumb for the current location
  useEffect(() => {
    if (!location.sourceId) return;
    let cancelled = false;
    Promise.all([
      service.listFolders(location.sourceId, location.folderId),
      service.getFolderPath(location.sourceId, location.folderId),
    ]).then(([f, p]) => {
      if (!cancelled) {
        setFolders(f);
        setPath(p);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [service, location, reloadKey]);

  // files
  useEffect(() => {
    if (!location.sourceId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const query = { search: debouncedSearch || undefined, kinds, sortBy, sortDir, page, pageSize };
    const request = searchingAll
      ? service.searchAll(query, config.sources)
      : service.listFiles(location.sourceId, {
          ...query,
          folderId: location.folderId,
          // searching inside a folder also looks in its subfolders
          recursive: !!debouncedSearch && location.folderId === null,
        });

    request
      .then((res) => {
        if (cancelled) return;
        setFiles((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
        setTotal(res.total);
        const errors = "errors" in res ? (res.errors as { sourceId: string; message: string }[]) : [];
        setWarnings(errors.map((e) => `${e.sourceId}: ${e.message}`));
      })
      .catch((err) => !cancelled && setError(err.message ?? "Failed to load files"))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [service, location, debouncedSearch, searchingAll, kinds, sortBy, sortDir, page, reloadKey, config.sources]);

  const source = sources.find((s) => s.id === location.sourceId);

  const upload = useCallback(
    async (list: FileList | File[]) => {
      const uploaded: FileItem[] = [];
      for (const f of Array.from(list)) {
        uploaded.push(await service.upload(location.sourceId, f, location.folderId));
      }
      setReloadKey((k) => k + 1);
      return uploaded;
    },
    [service, location]
  );

  return {
    sources,
    source,
    location,
    openSource: (sourceId: string) => setLocation({ sourceId, folderId: null }),
    openFolder: (folderId: string | null, sourceId = location.sourceId) => {
      setLocation({ sourceId, folderId });
      setSearch("");
    },
    folders,
    path,
    files,
    total,
    hasMore: files.length < total,
    loadMore: () => setPage((p) => p + 1),
    loading,
    error,
    warnings,
    search,
    setSearch,
    scope,
    setScope,
    searchingAll,
    kinds,
    setKinds,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    view,
    setView,
    canUpload: !!source?.capabilities.upload && config.allowUpload !== false,
    upload,
    refresh: () => setReloadKey((k) => k + 1),
  };
}

export type FileBrowserState = ReturnType<typeof useFileBrowser>;
