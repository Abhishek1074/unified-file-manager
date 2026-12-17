import { FileService } from "../file-service";
import { kindOf } from "../mime";
import type { FileItem, FileKind, FolderItem } from "../types";
import { MemoryAdapter } from "./memory-adapter";

// small seeded PRNG so the demo data is the same on every reload
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const MIME: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", svg: "image/svg+xml", webp: "image/webp", gif: "image/gif",
  mp4: "video/mp4", mov: "video/quicktime", mp3: "audio/mpeg", wav: "audio/wav",
  pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv: "text/csv",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  psd: "image/vnd.adobe.photoshop", ai: "application/postscript", fig: "application/octet-stream",
  zip: "application/zip", md: "text/markdown",
};

const HUES = [230, 200, 160, 30, 350, 270, 190, 15];

/** Generates a simple svg thumbnail so the demo works offline. */
function thumbnail(name: string, hue: number, w: number, h: number): string {
  const label = name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ").slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},70%,62%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},70%,42%)"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<circle cx="${w * 0.78}" cy="${h * 0.28}" r="${Math.min(w, h) * 0.16}" fill="rgba(255,255,255,.22)"/>
<path d="M0 ${h * 0.78} L${w * 0.3} ${h * 0.5} L${w * 0.55} ${h * 0.72} L${w * 0.75} ${h * 0.58} L${w} ${h * 0.8} V${h} H0Z" fill="rgba(255,255,255,.18)"/>
<text x="${w / 2}" y="${h * 0.93}" font-family="Arial, sans-serif" font-size="${Math.round(h / 12)}" fill="#fff" text-anchor="middle">${label}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const OWNERS = ["Aarav Mehta", "Priya Nair", "Kabir Singh", "Sneha Rao", "Rohan Das", "Isha Kapoor"];

interface Spec {
  folder: string; // "a/b/c"
  files: string[];
  tags?: string[];
}

function build(sourceId: string, specs: Spec[], seed: number): { folders: FolderItem[]; files: FileItem[] } {
  const rand = rng(seed);
  const folders = new Map<string, FolderItem>();

  const ensureFolder = (path: string): string | null => {
    if (!path) return null;
    if (folders.has(path)) return folders.get(path)!.id;
    const parts = path.split("/");
    const parentId = ensureFolder(parts.slice(0, -1).join("/"));
    const folder: FolderItem = { id: `${sourceId}:${path}`, sourceId, parentId, name: parts.at(-1)! };
    folders.set(path, folder);
    return folder.id;
  };

  const files: FileItem[] = [];
  const now = Date.now();
  for (const spec of specs) {
    const folderId = ensureFolder(spec.folder);
    for (const name of spec.files) {
      const ext = name.split(".").pop()!;
      const mimeType = MIME[ext] ?? "application/octet-stream";
      const kind: FileKind = kindOf(name, mimeType);
      const updated = new Date(now - Math.floor(rand() * 200) * 86400000 - Math.floor(rand() * 86400000));
      const created = new Date(updated.getTime() - Math.floor(rand() * 60) * 86400000);
      const landscape = rand() > 0.35;
      const [w, h] = kind === "video" ? [1920, 1080] : landscape ? [1600, 1000] : [1080, 1350];
      const visual = kind === "image" || kind === "video" || kind === "design";
      const sizeBase = { image: 2e6, video: 8e7, design: 4e7, archive: 1.5e8, audio: 6e6 }[kind as string] ?? 6e5;

      files.push({
        id: `${sourceId}:${spec.folder}/${name}`,
        sourceId,
        folderId,
        name,
        kind,
        mimeType,
        size: Math.round(sizeBase * (0.3 + rand() * 1.4)),
        createdAt: created.toISOString(),
        updatedAt: updated.toISOString(),
        owner: OWNERS[Math.floor(rand() * OWNERS.length)],
        tags: [...(spec.tags ?? []), ...spec.folder.split("/").slice(0, 1).map((t) => t.toLowerCase())],
        thumbnailUrl: visual ? thumbnail(name, HUES[Math.floor(rand() * HUES.length)], 480, Math.round((480 * h) / w)) : undefined,
        width: visual ? w : undefined,
        height: visual ? h : undefined,
      });
    }
  }
  return { folders: [...folders.values()], files };
}

export function createDemoService({ latency = 250 } = {}): FileService {
  const dam = build(
    "dam",
    [
      { folder: "Summer Sale 2026/Social", files: ["insta-post-01.png", "insta-post-02.png", "insta-story-01.png", "fb-carousel-1.jpg", "fb-carousel-2.jpg", "reel-teaser.mp4"], tags: ["summer-sale", "social"] },
      { folder: "Summer Sale 2026/Display", files: ["banner-728x90.png", "banner-300x250.png", "billboard-hero.jpg", "homepage-hero.webp"], tags: ["summer-sale", "display"] },
      { folder: "Summer Sale 2026/Video", files: ["tvc-30s-final.mp4", "tvc-15s-cutdown.mp4", "behind-the-scenes.mov"], tags: ["summer-sale", "video"] },
      { folder: "Diwali Campaign/Key Visuals", files: ["kv-master.psd", "kv-landscape.jpg", "kv-portrait.jpg", "diya-pattern.svg"], tags: ["diwali"] },
      { folder: "Diwali Campaign/Social", files: ["greeting-card-01.png", "greeting-card-02.png", "countdown-gif.gif", "festive-reel.mp4"], tags: ["diwali", "social"] },
      { folder: "Product Shots", files: ["sneaker-white.jpg", "sneaker-black.jpg", "backpack-blue.jpg", "watch-gold.jpg", "headphones.png", "bottle-steel.png"], tags: ["product"] },
      { folder: "Stock", files: ["office-team.jpg", "city-night.jpg", "beach-sunset.jpg", "mountain-trail.jpg"], tags: ["stock"] },
      { folder: "", files: ["moodboard-q1.fig", "color-study.ai"] },
    ],
    7
  );

  const drive = build(
    "drive",
    [
      { folder: "Briefs", files: ["summer-sale-brief.docx", "diwali-campaign-brief.pdf", "product-launch-brief.docx", "agency-onboarding.pdf"], tags: ["brief"] },
      { folder: "Reports/2026", files: ["q1-performance.xlsx", "q2-performance.xlsx", "q3-performance.xlsx", "media-spend.csv", "social-insights.pptx"], tags: ["report"] },
      { folder: "Reports/2025", files: ["annual-review-2025.pptx", "q4-performance.xlsx"], tags: ["report"] },
      { folder: "Contracts", files: ["influencer-agreement-template.docx", "vendor-nda.pdf", "photographer-contract.pdf"], tags: ["legal"] },
      { folder: "Pitch Decks", files: ["new-business-pitch.pptx", "credentials-deck.pptx", "case-studies.pdf"], tags: ["pitch"] },
      { folder: "", files: ["team-contacts.xlsx", "meeting-notes.md"] },
    ],
    21
  );

  const brand = build(
    "brand",
    [
      { folder: "Logos", files: ["logo-primary.svg", "logo-white.svg", "logo-mark.png", "logo-horizontal.png", "favicon.png"], tags: ["logo"] },
      { folder: "Guidelines", files: ["brand-guidelines-v3.pdf", "tone-of-voice.pdf", "social-media-playbook.pdf"], tags: ["guidelines"] },
      { folder: "Templates", files: ["presentation-template.pptx", "letterhead.docx", "email-signature.png"], tags: ["template"] },
      { folder: "Audio", files: ["sonic-logo.wav", "jingle-30s.mp3"], tags: ["audio"] },
    ],
    33
  );

  const archive = build(
    "archive",
    [
      { folder: "2024/Monsoon Offers", files: ["monsoon-kv.jpg", "monsoon-social-pack.zip", "monsoon-tvc.mp4"], tags: ["2024"] },
      { folder: "2024/Holiday", files: ["holiday-banners.zip", "holiday-hero.jpg", "holiday-report.pdf"], tags: ["2024"] },
      { folder: "2025/Back to School", files: ["bts-kv.jpg", "bts-social-01.png", "bts-social-02.png", "bts-assets.zip"], tags: ["2025"] },
      { folder: "2025/New Year", files: ["ny-countdown.mp4", "ny-greeting.png", "ny-results.pptx"], tags: ["2025"] },
    ],
    49
  );

  return new FileService([
    new MemoryAdapter({ id: "dam", label: "Creative DAM", description: "Campaign creatives and product shots", latency, ...dam }),
    new MemoryAdapter({ id: "drive", label: "Shared Drive", description: "Briefs, reports and documents", latency, ...drive }),
    new MemoryAdapter({
      id: "brand",
      label: "Brand Library",
      description: "Approved logos and guidelines (read only)",
      capabilities: { upload: false, delete: false, rename: false },
      latency,
      ...brand,
    }),
    new MemoryAdapter({
      id: "archive",
      label: "Campaign Archive",
      description: "Past campaigns (read only)",
      capabilities: { upload: false, delete: false, rename: false },
      latency,
      ...archive,
    }),
  ]);
}
