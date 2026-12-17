import { useRef, useState } from "react";
import type { FileKind, SortField } from "@ufm/file-core";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Search from "@mui/icons-material/Search";
import GridView from "@mui/icons-material/GridView";
import ViewList from "@mui/icons-material/ViewList";
import Sort from "@mui/icons-material/Sort";
import Upload from "@mui/icons-material/Upload";
import Check from "@mui/icons-material/Check";
import type { FileBrowserState } from "../hooks/useFileBrowser";
import { KIND_LABELS } from "./FileIcon";

const SORTS: { field: SortField; dir: "asc" | "desc"; label: string }[] = [
  { field: "name", dir: "asc", label: "Name (A-Z)" },
  { field: "name", dir: "desc", label: "Name (Z-A)" },
  { field: "updatedAt", dir: "desc", label: "Recently modified" },
  { field: "updatedAt", dir: "asc", label: "Oldest first" },
  { field: "size", dir: "desc", label: "Largest first" },
  { field: "size", dir: "asc", label: "Smallest first" },
];

export function Toolbar({ state, kindOptions }: { state: FileBrowserState; kindOptions: FileKind[] }) {
  const [sortEl, setSortEl] = useState<HTMLElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const toggleKind = (k: FileKind) =>
    state.setKinds(state.kinds.includes(k) ? state.kinds.filter((x) => x !== k) : [...state.kinds, k]);

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setUploading(true);
    setUploadError(null);
    try {
      await state.upload(list);
    } catch (e) {
      setUploadError((e as Error).message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Box sx={{ px: 2, pt: 1.5, pb: 1, borderBottom: 1, borderColor: "divider" }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.25 }}>
        <Breadcrumbs sx={{ flex: 1, minWidth: 0 }} maxItems={4}>
          {state.searchingAll ? (
            <Typography sx={{ fontWeight: 600 }}>Search results in all sources</Typography>
          ) : (
            [
              <Link
                key="root"
                component="button"
                underline="hover"
                color={state.path.length ? "inherit" : "text.primary"}
                onClick={() => state.openFolder(null)}
                sx={{ fontWeight: state.path.length ? 400 : 600 }}
              >
                {state.source?.label}
              </Link>,
              ...state.path.map((f, i) =>
                i === state.path.length - 1 ? (
                  <Typography key={f.id} sx={{ fontWeight: 600 }} noWrap>
                    {f.name}
                  </Typography>
                ) : (
                  <Link key={f.id} component="button" underline="hover" color="inherit" onClick={() => state.openFolder(f.id)}>
                    {f.name}
                  </Link>
                )
              ),
            ]
          )}
        </Breadcrumbs>

        {state.canUpload && (
          <>
            <input ref={inputRef} type="file" multiple hidden onChange={(e) => onFiles(e.target.files)} />
            <Button size="small" variant="outlined" startIcon={<Upload />} loading={uploading} onClick={() => inputRef.current?.click()}>
              Upload
            </Button>
          </>
        )}
      </Stack>

      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
        <TextField
          size="small"
          placeholder={state.scope === "all" ? "Search every source" : `Search in ${state.path.at(-1)?.name ?? state.source?.label}`}
          value={state.search}
          onChange={(e) => state.setSearch(e.target.value)}
          sx={{ width: 260 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <ToggleButtonGroup
          size="small"
          exclusive
          value={state.scope}
          onChange={(_, v) => v && state.setScope(v)}
          aria-label="Search scope"
        >
          <ToggleButton value="folder" sx={{ textTransform: "none", px: 1.25 }}>
            This location
          </ToggleButton>
          <ToggleButton value="all" sx={{ textTransform: "none", px: 1.25 }}>
            All sources
          </ToggleButton>
        </ToggleButtonGroup>

        {kindOptions.length > 1 &&
          kindOptions.map((k) => (
            <Chip
              key={k}
              size="small"
              label={KIND_LABELS[k]}
              variant={state.kinds.includes(k) ? "filled" : "outlined"}
              color={state.kinds.includes(k) ? "primary" : "default"}
              onClick={() => toggleKind(k)}
            />
          ))}

        <Box sx={{ flex: 1 }} />

        <Button size="small" color="inherit" startIcon={<Sort />} onClick={(e) => setSortEl(e.currentTarget)}>
          {SORTS.find((s) => s.field === state.sortBy && s.dir === state.sortDir)?.label}
        </Button>
        <Menu anchorEl={sortEl} open={!!sortEl} onClose={() => setSortEl(null)}>
          {SORTS.map((s) => {
            const active = s.field === state.sortBy && s.dir === state.sortDir;
            return (
              <MenuItem
                key={s.label}
                selected={active}
                onClick={() => {
                  state.setSortBy(s.field);
                  state.setSortDir(s.dir);
                  setSortEl(null);
                }}
              >
                <Check fontSize="small" sx={{ mr: 1, visibility: active ? "visible" : "hidden" }} />
                {s.label}
              </MenuItem>
            );
          })}
        </Menu>

        <ToggleButtonGroup size="small" exclusive value={state.view} onChange={(_, v) => v && state.setView(v)} aria-label="View">
          <ToggleButton value="grid" aria-label="Grid view">
            <GridView fontSize="small" />
          </ToggleButton>
          <ToggleButton value="list" aria-label="List view">
            <ViewList fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      {uploadError && (
        <Typography color="error" variant="body2" sx={{ mt: 1 }}>
          {uploadError}
        </Typography>
      )}
    </Box>
  );
}
