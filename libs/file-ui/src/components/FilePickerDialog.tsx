import { useEffect, useMemo, useState } from "react";
import type { FileItem } from "@ufm/file-core";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Close from "@mui/icons-material/Close";
import { FileBrowser } from "./FileBrowser";
import { describeAccept, resolveContext, type PickerContextConfig, type PickerContextId } from "../picker-contexts";

export interface FilePickerDialogProps {
  open: boolean;
  context: PickerContextId | PickerContextConfig;
  /** tweak a preset for one screen without registering a new context */
  overrides?: Partial<PickerContextConfig>;
  initialSelection?: FileItem[];
  onClose: () => void;
  onSelect: (files: FileItem[]) => void;
}

export function FilePickerDialog({ open, context, overrides, initialSelection = [], onClose, onSelect }: FilePickerDialogProps) {
  const config = useMemo(() => resolveContext(context, overrides), [context, overrides]);
  const [selected, setSelected] = useState<Map<string, FileItem>>(new Map());

  useEffect(() => {
    if (open) setSelected(new Map(initialSelection.map((f) => [f.id, f])));
    // only when the dialog opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggle = (f: FileItem) =>
    setSelected((prev) => {
      if (!config.multiple) return prev.has(f.id) ? new Map() : new Map([[f.id, f]]);
      const next = new Map(prev);
      if (next.has(f.id)) next.delete(f.id);
      else next.set(f.id, f);
      return next;
    });

  const confirm = (files = [...selected.values()]) => {
    onSelect(files);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      slotProps={{ paper: { sx: { height: "min(820px, 90vh)" } } }}
      aria-labelledby="ufm-picker-title"
    >
      <DialogTitle id="ufm-picker-title" sx={{ display: "flex", alignItems: "flex-start", gap: 2, pb: 1.5 }}>
        <Box sx={{ flex: 1 }}>
          {config.title}
          <Typography variant="body2" color="text.secondary">
            {config.description ?? `Allowed: ${describeAccept(config)}`}
          </Typography>
        </Box>
        <IconButton onClick={onClose} aria-label="Close" size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <Box sx={{ flex: 1, minHeight: 0, borderTop: 1, borderBottom: 1, borderColor: "divider" }}>
        {open && (
          <FileBrowser config={config} mode="pick" selected={selected} onToggle={toggle} onConfirm={(f) => confirm([f])} />
        )}
      </Box>

      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {selected.size === 0
            ? config.multiple
              ? "Nothing selected"
              : "Select a file"
            : `${selected.size} selected${config.multiple && config.maxFiles ? ` of max ${config.maxFiles}` : ""}`}
          {selected.size > 0 && config.multiple && (
            <Button size="small" onClick={() => setSelected(new Map())} sx={{ ml: 1 }}>
              Clear
            </Button>
          )}
        </Typography>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={selected.size === 0} onClick={() => confirm()}>
          {config.multiple ? `Add ${selected.size || ""} file${selected.size === 1 ? "" : "s"}` : "Select"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
