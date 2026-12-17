import type { FileItem, SourceInfo } from "@ufm/file-core";
import { formatBytes } from "@ufm/file-core";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Close from "@mui/icons-material/Close";
import { Thumb } from "./FileViews";

const dateTimeFmt = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" sx={{ justifyContent: "space-between", py: 0.5, gap: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ textAlign: "right", wordBreak: "break-word" }}>
        {value}
      </Typography>
    </Stack>
  );
}

export function PreviewPanel({ file, source, onClose }: { file: FileItem; source?: SourceInfo; onClose: () => void }) {
  return (
    <Box component="aside" sx={{ width: 300, flexShrink: 0, borderLeft: 1, borderColor: "divider", overflowY: "auto" }}>
      <Stack direction="row" sx={{ alignItems: "center", px: 2, py: 1.25 }}>
        <Typography sx={{ fontWeight: 600, flex: 1 }} noWrap>
          Details
        </Typography>
        <IconButton size="small" onClick={onClose} aria-label="Close details">
          <Close fontSize="small" />
        </IconButton>
      </Stack>
      <Thumb file={file} height={180} />
      <Box sx={{ p: 2 }}>
        <Typography sx={{ fontWeight: 600, wordBreak: "break-word", mb: 1 }}>{file.name}</Typography>
        <Row label="Source" value={source?.label ?? file.sourceId} />
        <Row label="Type" value={file.mimeType} />
        <Row label="Size" value={formatBytes(file.size)} />
        {file.width && <Row label="Dimensions" value={`${file.width} x ${file.height}`} />}
        <Row label="Owner" value={file.owner} />
        <Row label="Modified" value={dateTimeFmt.format(new Date(file.updatedAt))} />
        <Row label="Created" value={dateTimeFmt.format(new Date(file.createdAt))} />
        {file.tags.length > 0 && (
          <>
            <Divider sx={{ my: 1.5 }} />
            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
              {file.tags.map((t) => (
                <Chip key={t} label={t} size="small" />
              ))}
            </Stack>
          </>
        )}
      </Box>
    </Box>
  );
}
