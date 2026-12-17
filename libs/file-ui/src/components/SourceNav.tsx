import { useEffect, useState } from "react";
import type { FolderItem } from "@ufm/file-core";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import CloudOutlined from "@mui/icons-material/CloudOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import FolderOpenOutlined from "@mui/icons-material/FolderOpenOutlined";
import ChevronRight from "@mui/icons-material/ChevronRight";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { useFileService } from "../provider";
import type { FileBrowserState } from "../hooks/useFileBrowser";

/** Lazily loaded folder tree, children are fetched the first time a node is expanded. */
function FolderNode({
  folder,
  depth,
  state,
}: {
  folder: FolderItem;
  depth: number;
  state: FileBrowserState;
}) {
  const service = useFileService();
  const [open, setOpen] = useState(false);
  const [children, setChildren] = useState<FolderItem[] | null>(null);
  const active = state.location.folderId === folder.id;
  const inPath = state.path.some((p) => p.id === folder.id);

  // auto expand the branch that contains the current folder
  useEffect(() => {
    if (inPath && !active) setOpen(true);
  }, [inPath, active]);

  useEffect(() => {
    if (open && children === null) service.listFolders(folder.sourceId, folder.id).then(setChildren);
  }, [open, children, service, folder]);

  return (
    <>
      <ListItemButton
        selected={active}
        onClick={() => state.openFolder(folder.id, folder.sourceId)}
        sx={{ pl: 1 + depth * 1.75, py: 0.25, borderRadius: 1, minHeight: 32 }}
      >
        <IconButton
          size="small"
          aria-label={open ? "Collapse" : "Expand"}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          sx={{ mr: 0.25, visibility: children?.length === 0 ? "hidden" : "visible" }}
        >
          {open ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
        </IconButton>
        <ListItemIcon sx={{ minWidth: 28 }}>
          {active ? <FolderOpenOutlined fontSize="small" color="primary" /> : <FolderOutlined fontSize="small" />}
        </ListItemIcon>
        <ListItemText primary={folder.name} slotProps={{ primary: { noWrap: true, sx: { fontSize: 13.5 } } }} />
      </ListItemButton>
      <Collapse in={open} unmountOnExit>
        {children?.map((c) => (
          <FolderNode key={c.id} folder={c} depth={depth + 1} state={state} />
        ))}
      </Collapse>
    </>
  );
}

function RootFolders({ sourceId, state }: { sourceId: string; state: FileBrowserState }) {
  const service = useFileService();
  const [roots, setRoots] = useState<FolderItem[]>([]);
  useEffect(() => {
    service.listFolders(sourceId, null).then(setRoots);
  }, [service, sourceId]);
  return (
    <>
      {roots.map((f) => (
        <FolderNode key={f.id} folder={f} depth={1} state={state} />
      ))}
    </>
  );
}

export function SourceNav({ state }: { state: FileBrowserState }) {
  return (
    <Box component="nav" sx={{ width: 250, flexShrink: 0, borderRight: 1, borderColor: "divider", overflowY: "auto", py: 1 }}>
      <List dense disablePadding subheader={<ListSubheader sx={{ lineHeight: "32px", bgcolor: "transparent" }}>Sources</ListSubheader>}>
        {state.sources.map((s) => {
          const current = s.id === state.location.sourceId;
          return (
            <Box key={s.id} sx={{ px: 1 }}>
              <ListItemButton
                selected={current && state.location.folderId === null && !state.searchingAll}
                onClick={() => state.openSource(s.id)}
                sx={{ borderRadius: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <CloudOutlined fontSize="small" color={current ? "primary" : "inherit"} />
                </ListItemIcon>
                <ListItemText
                  primary={s.label}
                  secondary={s.description}
                  slotProps={{ primary: { sx: { fontWeight: current ? 600 : 400 } }, secondary: { noWrap: true, sx: { fontSize: 11.5 } } }}
                />
                {!s.capabilities.upload && (
                  <Tooltip title="Read only">
                    <LockOutlined sx={{ fontSize: 15, color: "text.disabled" }} />
                  </Tooltip>
                )}
              </ListItemButton>
              {current && <RootFolders sourceId={s.id} state={state} />}
            </Box>
          );
        })}
      </List>
    </Box>
  );
}
