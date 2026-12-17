import type { FileItem } from "@ufm/file-core";
import { formatBytes, matchesAccept } from "@ufm/file-core";

/**
 * Describes *where* the picker is being used. Each feature in an app
 * registers its own context so the same component behaves differently:
 * which sources show up, which files can be picked, how many, etc.
 */
export interface PickerContextConfig {
  id: string;
  title: string;
  description?: string;
  /** kinds ("image"), extensions (".pdf"), mime types or wildcards ("image/*") */
  accept?: string[];
  multiple?: boolean;
  maxFiles?: number;
  /** bytes */
  maxSize?: number;
  /** limit to these source ids, all sources when empty */
  sources?: string[];
  defaultSource?: string;
  defaultView?: "grid" | "list";
  allowUpload?: boolean;
}

export const PICKER_CONTEXTS = {
  general: {
    id: "general",
    title: "Select files",
    multiple: true,
    allowUpload: true,
  },
  "campaign-creatives": {
    id: "campaign-creatives",
    title: "Choose campaign creatives",
    description: "Images and videos for the campaign. Up to 8 files, 100 MB each.",
    accept: ["image", "video"],
    multiple: true,
    maxFiles: 8,
    maxSize: 100 * 1024 * 1024,
    sources: ["dam", "archive"],
    defaultSource: "dam",
    defaultView: "grid",
    allowUpload: true,
  },
  "campaign-brief": {
    id: "campaign-brief",
    title: "Attach the brief",
    description: "A single PDF or Word document.",
    accept: [".pdf", ".docx"],
    multiple: false,
    sources: ["drive"],
    defaultView: "list",
    allowUpload: true,
  },
  "brand-logo": {
    id: "brand-logo",
    title: "Pick a logo",
    description: "Only approved SVG or PNG logos from the brand library.",
    accept: [".svg", ".png"],
    multiple: false,
    sources: ["brand"],
    defaultView: "grid",
    allowUpload: false,
  },
  "brand-docs": {
    id: "brand-docs",
    title: "Reference documents",
    description: "Guidelines, templates and decks.",
    accept: ["document", "presentation"],
    multiple: true,
    maxFiles: 5,
    sources: ["brand", "drive"],
    defaultView: "list",
  },
  "report-attachments": {
    id: "report-attachments",
    title: "Attach reports",
    accept: ["spreadsheet", "presentation", "document"],
    multiple: true,
    sources: ["drive"],
    defaultView: "list",
    allowUpload: true,
  },
} satisfies Record<string, PickerContextConfig>;

export type PickerContextId = keyof typeof PICKER_CONTEXTS;

export function resolveContext(
  context: PickerContextId | PickerContextConfig,
  overrides: Partial<PickerContextConfig> = {}
): PickerContextConfig {
  const base = typeof context === "string" ? PICKER_CONTEXTS[context] : context;
  if (!base) throw new Error(`Unknown picker context "${String(context)}"`);
  return { ...base, ...overrides };
}

/**
 * Returns why a file can't be selected in this context, or null if it can.
 * Kept separate from the components so it's easy to test.
 */
export function selectionBlocker(
  file: FileItem,
  config: PickerContextConfig,
  selected: ReadonlyMap<string, FileItem>
): string | null {
  if (selected.has(file.id)) return null; // can always unselect
  if (!matchesAccept(file, config.accept)) return "This file type isn't allowed here";
  if (config.maxSize && file.size > config.maxSize) return `Larger than ${formatBytes(config.maxSize)}`;
  if (config.multiple && config.maxFiles && selected.size >= config.maxFiles) {
    return `You can pick up to ${config.maxFiles} files`;
  }
  return null;
}

export function describeAccept(config: PickerContextConfig): string {
  if (!config.accept?.length) return "Any file";
  return config.accept.map((a) => (a.startsWith(".") ? a.slice(1).toUpperCase() : a)).join(", ");
}
