import { useState } from "react";
import type { FileItem } from "@ufm/file-core";
import { formatBytes } from "@ufm/file-core";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AttachFile from "@mui/icons-material/AttachFile";
import Close from "@mui/icons-material/Close";
import { FilePickerDialog } from "./FilePickerDialog";
import { FileIcon } from "./FileIcon";
import { describeAccept, resolveContext, type PickerContextConfig, type PickerContextId } from "../picker-contexts";

export interface FileFieldProps {
  label: string;
  context: PickerContextId | PickerContextConfig;
  overrides?: Partial<PickerContextConfig>;
  value: FileItem[];
  onChange: (files: FileItem[]) => void;
  helperText?: string;
  error?: boolean;
  required?: boolean;
}

/** Form field that opens the picker and shows what was chosen. Drop it into any form. */
export function FileField({ label, context, overrides, value, onChange, helperText, error, required }: FileFieldProps) {
  const [open, setOpen] = useState(false);
  const config = resolveContext(context, overrides);

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 0.75 }}>
        {label}
        {required && <Box component="span" sx={{ color: "error.main" }}> *</Box>}
      </Typography>

      <Paper
        variant="outlined"
        sx={{ p: 1.5, borderStyle: value.length ? "solid" : "dashed", borderColor: error ? "error.main" : undefined }}
      >
        {value.length > 0 && (
          <Stack spacing={1} sx={{ mb: 1.5 }}>
            {value.map((f) => (
              <Stack key={f.id} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                {f.thumbnailUrl ? (
                  <Box component="img" src={f.thumbnailUrl} alt="" sx={{ width: 44, height: 44, objectFit: "cover", borderRadius: 1 }} />
                ) : (
                  <Box sx={{ width: 44, height: 44, display: "grid", placeItems: "center", bgcolor: "grey.100", borderRadius: 1 }}>
                    <FileIcon kind={f.kind} />
                  </Box>
                )}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                    {f.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatBytes(f.size)}
                  </Typography>
                </Box>
                <IconButton size="small" aria-label={`Remove ${f.name}`} onClick={() => onChange(value.filter((v) => v.id !== f.id))}>
                  <Close fontSize="small" />
                </IconButton>
              </Stack>
            ))}
          </Stack>
        )}
        <Button startIcon={<AttachFile />} variant={value.length ? "text" : "outlined"} onClick={() => setOpen(true)}>
          {value.length ? "Change selection" : config.multiple ? "Choose files" : "Choose a file"}
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ ml: 1.5 }}>
          {describeAccept(config)}
          {config.multiple && config.maxFiles ? ` · up to ${config.maxFiles}` : ""}
        </Typography>
      </Paper>
      {helperText && <FormHelperText error={error}>{helperText}</FormHelperText>}

      <FilePickerDialog
        open={open}
        context={config}
        initialSelection={value}
        onClose={() => setOpen(false)}
        onSelect={onChange}
      />
    </Box>
  );
}
