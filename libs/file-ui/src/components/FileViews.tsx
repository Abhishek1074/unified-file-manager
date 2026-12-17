import type { FileItem, FolderItem } from "@ufm/file-core";
import { formatBytes } from "@ufm/file-core";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import Checkbox from "@mui/material/Checkbox";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import FolderRounded from "@mui/icons-material/FolderRounded";
import { FileIcon } from "./FileIcon";

export interface FileViewProps {
  folders: FolderItem[];
  files: FileItem[];
  selectable: boolean;
  isSelected: (f: FileItem) => boolean;
  blocker: (f: FileItem) => string | null;
  onFileClick: (f: FileItem) => void;
  onFileDoubleClick?: (f: FileItem) => void;
  onFolderOpen: (f: FolderItem) => void;
  showSource?: (f: FileItem) => string | undefined;
}

const dateFmt = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" });

export function Thumb({ file, height = 120 }: { file: FileItem; height?: number }) {
  return (
    <Box
      sx={{
        height,
        display: "grid",
        placeItems: "center",
        bgcolor: "grey.100",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {file.thumbnailUrl ? (
        <Box component="img" src={file.thumbnailUrl} alt="" loading="lazy" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <FileIcon kind={file.kind} sx={{ fontSize: height / 2.6 }} />
      )}
      {file.kind === "video" && (
        <Box sx={{ position: "absolute", bottom: 6, right: 6, bgcolor: "rgba(0,0,0,.6)", color: "#fff", px: 0.75, borderRadius: 1, fontSize: 11 }}>
          VIDEO
        </Box>
      )}
    </Box>
  );
}

export function FileGrid(p: FileViewProps) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 1.5 }}>
      {p.folders.map((f) => (
        <Card key={f.id} variant="outlined">
          <CardActionArea onClick={() => p.onFolderOpen(f)} sx={{ display: "flex", justifyContent: "flex-start", gap: 1, p: 1.5 }}>
            <FolderRounded sx={{ color: "#f5b400" }} />
            <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
              {f.name}
            </Typography>
          </CardActionArea>
        </Card>
      ))}
      {p.files.map((f) => {
        const selected = p.isSelected(f);
        const blocked = p.selectable ? p.blocker(f) : null;
        return (
          <Tooltip key={f.id} title={blocked ?? ""} placement="top" disableInteractive>
            <Card
              variant="outlined"
              sx={{
                position: "relative",
                opacity: blocked ? 0.45 : 1,
                borderColor: selected ? "primary.main" : undefined,
                boxShadow: selected ? (t) => `0 0 0 2px ${t.palette.primary.main}` : undefined,
              }}
            >
              <CardActionArea
                onClick={() => p.onFileClick(f)}
                onDoubleClick={() => p.onFileDoubleClick?.(f)}
                aria-disabled={!!blocked}
                aria-pressed={p.selectable ? selected : undefined}
              >
                <Thumb file={f} />
                <Box sx={{ p: 1.25 }}>
                  <Typography variant="body2" noWrap title={f.name} sx={{ fontWeight: 500 }}>
                    {f.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap component="div">
                    {formatBytes(f.size)}
                    {p.showSource?.(f) ? ` · ${p.showSource(f)}` : ""}
                  </Typography>
                </Box>
              </CardActionArea>
              {p.selectable && (
                <Checkbox
                  size="small"
                  checked={selected}
                  disabled={!!blocked}
                  onChange={() => p.onFileClick(f)}
                  slotProps={{ input: { "aria-label": `Select ${f.name}` } }}
                  sx={{ position: "absolute", top: 4, left: 4, bgcolor: "rgba(255,255,255,.85)", p: 0.25, "&:hover": { bgcolor: "#fff" } }}
                />
              )}
            </Card>
          </Tooltip>
        );
      })}
    </Box>
  );
}

export function FileTable(p: FileViewProps) {
  return (
    <Table size="small" stickyHeader>
      <TableHead>
        <TableRow>
          {p.selectable && <TableCell padding="checkbox" />}
          <TableCell>Name</TableCell>
          <TableCell>Owner</TableCell>
          <TableCell>Modified</TableCell>
          <TableCell align="right">Size</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {p.folders.map((f) => (
          <TableRow key={f.id} hover onClick={() => p.onFolderOpen(f)} sx={{ cursor: "pointer" }}>
            {p.selectable && <TableCell padding="checkbox" />}
            <TableCell>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <FolderRounded sx={{ color: "#f5b400" }} fontSize="small" />
                {f.name}
              </Box>
            </TableCell>
            <TableCell />
            <TableCell />
            <TableCell />
          </TableRow>
        ))}
        {p.files.map((f) => {
          const selected = p.isSelected(f);
          const blocked = p.selectable ? p.blocker(f) : null;
          return (
            <TableRow
              key={f.id}
              hover
              selected={selected}
              onClick={() => p.onFileClick(f)}
              onDoubleClick={() => p.onFileDoubleClick?.(f)}
              sx={{ cursor: blocked ? "not-allowed" : "pointer", opacity: blocked ? 0.45 : 1 }}
              title={blocked ?? undefined}
            >
              {p.selectable && (
                <TableCell padding="checkbox">
                  <Checkbox size="small" checked={selected} disabled={!!blocked} slotProps={{ input: { "aria-label": `Select ${f.name}` } }} />
                </TableCell>
              )}
              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
                  <FileIcon kind={f.kind} fontSize="small" />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" noWrap>
                      {f.name}
                    </Typography>
                    {p.showSource?.(f) && (
                      <Typography variant="caption" color="text.secondary">
                        {p.showSource(f)}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </TableCell>
              <TableCell sx={{ color: "text.secondary" }}>{f.owner}</TableCell>
              <TableCell sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>{dateFmt.format(new Date(f.updatedAt))}</TableCell>
              <TableCell align="right" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                {formatBytes(f.size)}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
