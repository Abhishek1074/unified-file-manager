import type { FileItem, FileKind } from "./types";

const EXTENSIONS: Record<FileKind, string[]> = {
  image: ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"],
  video: ["mp4", "mov", "webm", "avi"],
  audio: ["mp3", "wav", "aac", "ogg"],
  document: ["pdf", "doc", "docx", "txt", "md", "rtf"],
  spreadsheet: ["xls", "xlsx", "csv"],
  presentation: ["ppt", "pptx", "key"],
  design: ["psd", "ai", "fig", "sketch", "indd"],
  archive: ["zip", "rar", "7z", "tar", "gz"],
  other: [],
};

const MIME_PREFIX: Partial<Record<string, FileKind>> = {
  image: "image",
  video: "video",
  audio: "audio",
};

export function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toLowerCase() : "";
}

export function kindOf(name: string, mimeType = ""): FileKind {
  const ext = extensionOf(name);
  for (const [kind, exts] of Object.entries(EXTENSIONS) as [FileKind, string[]][]) {
    if (exts.includes(ext)) return kind;
  }
  return MIME_PREFIX[mimeType.split("/")[0]] ?? "other";
}

/**
 * `accept` works like the html input attribute but also understands kinds:
 *   ["image", "video"]            -> any image or video
 *   [".pdf", "application/zip"]   -> by extension or mime type
 *   ["image/*"]                   -> mime wildcard
 * An empty list accepts everything.
 */
export function matchesAccept(file: Pick<FileItem, "name" | "kind" | "mimeType">, accept: string[] = []): boolean {
  if (accept.length === 0) return true;
  const ext = extensionOf(file.name);

  return accept.some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return r.slice(1) === ext;
    if (r.endsWith("/*")) return file.mimeType.startsWith(r.slice(0, -1));
    if (r.includes("/")) return file.mimeType === r;
    return file.kind === r;
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[i]}`;
}
