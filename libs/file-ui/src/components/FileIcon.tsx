import type { FileKind } from "@ufm/file-core";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import MovieOutlined from "@mui/icons-material/MovieOutlined";
import AudiotrackOutlined from "@mui/icons-material/AudiotrackOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import TableChartOutlined from "@mui/icons-material/TableChartOutlined";
import SlideshowOutlined from "@mui/icons-material/SlideshowOutlined";
import BrushOutlined from "@mui/icons-material/BrushOutlined";
import FolderZipOutlined from "@mui/icons-material/FolderZipOutlined";
import InsertDriveFileOutlined from "@mui/icons-material/InsertDriveFileOutlined";
import type { SvgIconProps } from "@mui/material/SvgIcon";

const ICONS: Record<FileKind, typeof ImageOutlined> = {
  image: ImageOutlined,
  video: MovieOutlined,
  audio: AudiotrackOutlined,
  document: DescriptionOutlined,
  spreadsheet: TableChartOutlined,
  presentation: SlideshowOutlined,
  design: BrushOutlined,
  archive: FolderZipOutlined,
  other: InsertDriveFileOutlined,
};

export const KIND_COLORS: Record<FileKind, string> = {
  image: "#2563eb",
  video: "#db2777",
  audio: "#7c3aed",
  document: "#dc2626",
  spreadsheet: "#16a34a",
  presentation: "#ea580c",
  design: "#0891b2",
  archive: "#a16207",
  other: "#64748b",
};

export const KIND_LABELS: Record<FileKind, string> = {
  image: "Images",
  video: "Videos",
  audio: "Audio",
  document: "Documents",
  spreadsheet: "Spreadsheets",
  presentation: "Presentations",
  design: "Design files",
  archive: "Archives",
  other: "Other",
};

export function FileIcon({ kind, ...props }: { kind: FileKind } & SvgIconProps) {
  const Icon = ICONS[kind] ?? InsertDriveFileOutlined;
  return <Icon sx={{ color: KIND_COLORS[kind] }} {...props} />;
}
