import { useMemo, useState } from "react";
import type { FileItem, FileKind } from "@ufm/file-core";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import InboxOutlined from "@mui/icons-material/InboxOutlined";
import { useFileBrowser } from "../hooks/useFileBrowser";
import type { PickerContextConfig } from "../picker-contexts";
import { selectionBlocker } from "../picker-contexts";
import { SourceNav } from "./SourceNav";
import { Toolbar } from "./Toolbar";
import { FileGrid, FileTable } from "./FileViews";
import { PreviewPanel } from "./PreviewPanel";

const ALL_KINDS: FileKind[] = ["image", "video", "document", "spreadsheet", "presentation", "design", "audio", "archive"];

export interface FileBrowserProps {
  config: PickerContextConfig;
  /** "manage" shows a details panel, "pick" lets the user select files */
  mode?: "manage" | "pick";
  selected?: ReadonlyMap<string, FileItem>;
  onToggle?: (file: FileItem) => void;
  /** double click in single select mode */
  onConfirm?: (file: FileItem) => void;
  height?: number | string;
}

export function FileBrowser({ config, mode = "manage", selected = new Map(), onToggle, onConfirm, height = "100%" }: FileBrowserProps) {
  const state = useFileBrowser(config);
  const [preview, setPreview] = useState<FileItem | null>(null);
  const picking = mode === "pick";

  // only offer type filters that make sense for this context
  const kindOptions = useMemo(() => {
    if (!config.accept?.length) return ALL_KINDS;
    return ALL_KINDS.filter((k) => config.accept!.includes(k));
  }, [config.accept]);

  const sourceLabel = (f: FileItem) =>
    state.searchingAll ? state.sources.find((s) => s.id === f.sourceId)?.label : undefined;

  const viewProps = {
    folders: state.search ? [] : state.folders,
    files: state.files,
    selectable: picking,
    isSelected: (f: FileItem) => selected.has(f.id),
    blocker: (f: FileItem) => selectionBlocker(f, config, selected),
    onFileClick: (f: FileItem) => {
      if (picking) {
        if (!selectionBlocker(f, config, selected)) onToggle?.(f);
      } else setPreview(f);
    },
    onFileDoubleClick: (f: FileItem) => {
      if (picking && !config.multiple && !selectionBlocker(f, config, selected)) onConfirm?.(f);
    },
    onFolderOpen: (f: { id: string; sourceId: string }) => state.openFolder(f.id, f.sourceId),
    showSource: sourceLabel,
  };

  const empty = !state.loading && !state.error && state.files.length === 0 && viewProps.folders.length === 0;

  return (
    <Box sx={{ display: "flex", height, minHeight: 0, bgcolor: "background.paper" }}>
      <SourceNav state={state} />

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Toolbar state={state} kindOptions={kindOptions} />
        <Box sx={{ height: 3 }}>{state.loading && <LinearProgress />}</Box>

        <Box sx={{ flex: 1, overflowY: "auto", p: state.view === "grid" ? 2 : 0 }}>
          {state.error && (
            <Alert severity="error" sx={{ m: 2 }} action={<Button onClick={state.refresh}>Retry</Button>}>
              {state.error}
            </Alert>
          )}
          {state.warnings.length > 0 && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Some sources couldn't be searched: {state.warnings.join(", ")}
            </Alert>
          )}

          {empty ? (
            <Box sx={{ textAlign: "center", color: "text.secondary", py: 8 }}>
              <InboxOutlined sx={{ fontSize: 48, opacity: 0.5 }} />
              <Typography>{state.search ? "No files match your search" : "This folder is empty"}</Typography>
            </Box>
          ) : state.view === "grid" ? (
            <FileGrid {...viewProps} />
          ) : (
            <FileTable {...viewProps} />
          )}

          {state.hasMore && !state.loading && (
            <Box sx={{ textAlign: "center", py: 2 }}>
              <Button onClick={state.loadMore}>Load more ({state.total - state.files.length} left)</Button>
            </Box>
          )}
        </Box>
      </Box>

      {!picking && preview && (
        <PreviewPanel file={preview} source={state.sources.find((s) => s.id === preview.sourceId)} onClose={() => setPreview(null)} />
      )}
    </Box>
  );
}
