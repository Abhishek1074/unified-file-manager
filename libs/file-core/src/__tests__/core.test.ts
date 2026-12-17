import { describe, expect, it } from "vitest";
import { FileService, MemoryAdapter, applyQuery, formatBytes, kindOf, matchesAccept, type FileItem } from "../index";

const file = (over: Partial<FileItem>): FileItem => ({
  id: over.name ?? "x",
  sourceId: "s",
  folderId: null,
  name: "file.txt",
  kind: "document",
  mimeType: "text/plain",
  size: 100,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  owner: "me",
  tags: [],
  ...over,
});

describe("mime helpers", () => {
  it("detects kind from extension, falls back to mime", () => {
    expect(kindOf("hero.PNG")).toBe("image");
    expect(kindOf("deck.pptx")).toBe("presentation");
    expect(kindOf("master.psd")).toBe("design");
    expect(kindOf("clip", "video/mp4")).toBe("video");
    expect(kindOf("unknown.xyz")).toBe("other");
  });

  it("matches accept rules by kind, extension, mime and wildcard", () => {
    const png = { name: "a.png", kind: "image" as const, mimeType: "image/png" };
    const pdf = { name: "b.pdf", kind: "document" as const, mimeType: "application/pdf" };
    expect(matchesAccept(png, [])).toBe(true);
    expect(matchesAccept(png, ["image"])).toBe(true);
    expect(matchesAccept(pdf, ["image", "video"])).toBe(false);
    expect(matchesAccept(pdf, [".pdf"])).toBe(true);
    expect(matchesAccept(png, ["image/*"])).toBe(true);
    expect(matchesAccept(pdf, ["application/pdf"])).toBe(true);
  });

  it("formats bytes", () => {
    expect(formatBytes(500)).toBe("500 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(25 * 1024 * 1024)).toBe("25 MB");
  });
});

describe("applyQuery", () => {
  const files = [
    file({ name: "img10.png", kind: "image", size: 300, folderId: "a", updatedAt: "2026-03-01T00:00:00Z" }),
    file({ name: "img2.png", kind: "image", size: 100, folderId: "a", updatedAt: "2026-01-01T00:00:00Z" }),
    file({ name: "brief.pdf", kind: "document", size: 200, folderId: "b", tags: ["summer"] }),
  ];

  it("filters by folder unless recursive", () => {
    expect(applyQuery(files, { folderId: "a" }).total).toBe(2);
    expect(applyQuery(files, { folderId: "a", recursive: true }).total).toBe(3);
  });

  it("uses natural sort for names", () => {
    expect(applyQuery(files, { kinds: ["image"] }).items.map((f) => f.name)).toEqual(["img2.png", "img10.png"]);
  });

  it("sorts by size and date", () => {
    expect(applyQuery(files, { sortBy: "size", sortDir: "desc" }).items[0].name).toBe("img10.png");
    expect(applyQuery(files, { sortBy: "updatedAt" }).items[0].name).toBe("img2.png");
  });

  it("searches names and tags", () => {
    expect(applyQuery(files, { search: "SUMMER" }).items.map((f) => f.name)).toEqual(["brief.pdf"]);
  });

  it("paginates", () => {
    const p = applyQuery(files, { pageSize: 2, page: 2 });
    expect(p.items).toHaveLength(1);
    expect(p.total).toBe(3);
  });
});

describe("FileService", () => {
  const make = () =>
    new FileService([
      new MemoryAdapter({ id: "one", label: "One", files: [file({ id: "1", name: "logo.svg", kind: "image", sourceId: "one" })] }),
      new MemoryAdapter({
        id: "two",
        label: "Two",
        capabilities: { upload: false },
        files: [file({ id: "2", name: "logo-guide.pdf", sourceId: "two" })],
      }),
    ]);

  it("lists sources and rejects duplicates", () => {
    const s = make();
    expect(s.sources().map((x) => x.id)).toEqual(["one", "two"]);
    expect(() => s.register(new MemoryAdapter({ id: "one", label: "dup" }))).toThrow();
  });

  it("searches across all sources", async () => {
    const res = await make().searchAll({ search: "logo" });
    expect(res.items.map((f) => f.sourceId).sort()).toEqual(["one", "two"]);
    expect(res.errors).toEqual([]);
  });

  it("keeps going when one source fails", async () => {
    const s = make();
    s.register({
      id: "broken",
      label: "Broken",
      capabilities: { upload: false, delete: false, rename: false },
      listFolders: async () => [],
      getFolderPath: async () => [],
      getFile: async () => null,
      listFiles: async () => {
        throw new Error("timeout");
      },
    });
    const res = await s.searchAll({ search: "logo" });
    expect(res.total).toBe(2);
    expect(res.errors).toEqual([{ sourceId: "broken", message: "timeout" }]);
  });

  it("blocks uploads to read only sources", () => {
    expect(() => make().upload("two", new File(["x"], "a.txt"), null)).toThrow(/read only/);
  });
});
