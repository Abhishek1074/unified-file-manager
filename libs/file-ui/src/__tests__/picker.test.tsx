import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createDemoService, type FileItem } from "@ufm/file-core";
import { FileManagerProvider } from "../provider";
import { FilePickerDialog } from "../components/FilePickerDialog";
import { PICKER_CONTEXTS, resolveContext, selectionBlocker } from "../picker-contexts";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const file = (over: Partial<FileItem>): FileItem => ({
  id: "1",
  sourceId: "dam",
  folderId: null,
  name: "a.png",
  kind: "image",
  mimeType: "image/png",
  size: 1000,
  createdAt: "",
  updatedAt: "",
  owner: "",
  tags: [],
  ...over,
});

describe("selectionBlocker", () => {
  const creatives = resolveContext("campaign-creatives");

  it("allows matching files", () => {
    expect(selectionBlocker(file({}), creatives, new Map())).toBeNull();
  });

  it("blocks wrong types", () => {
    expect(selectionBlocker(file({ name: "a.pdf", kind: "document", mimeType: "application/pdf" }), creatives, new Map())).toMatch(/type/);
  });

  it("blocks files over the size limit", () => {
    expect(selectionBlocker(file({ size: 500 * 1024 * 1024 }), creatives, new Map())).toMatch(/Larger than/);
  });

  it("enforces max files but still lets you unselect", () => {
    const selected = new Map(Array.from({ length: 8 }, (_, i) => [String(i), file({ id: String(i) })]));
    expect(selectionBlocker(file({ id: "new" }), creatives, selected)).toMatch(/up to 8/);
    expect(selectionBlocker(file({ id: "3" }), creatives, selected)).toBeNull();
  });

  it("supports overrides on top of a preset", () => {
    const cfg = resolveContext("campaign-creatives", { accept: ["video"] });
    expect(cfg.maxFiles).toBe(PICKER_CONTEXTS["campaign-creatives"].maxFiles);
    expect(selectionBlocker(file({}), cfg, new Map())).not.toBeNull();
  });
});

describe("<FilePickerDialog />", () => {
  it("only shows the sources for its context and returns the picked file", async () => {
    const onSelect = vi.fn();
    render(
      <FileManagerProvider service={createDemoService({ latency: 0 })}>
        <FilePickerDialog open context="brand-logo" onClose={() => {}} onSelect={onSelect} />
      </FileManagerProvider>
    );

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Pick a logo")).toBeTruthy();
    // brand-logo is limited to the brand library
    expect(within(dialog).getAllByText("Brand Library").length).toBeGreaterThan(0);
    expect(within(dialog).queryByText("Creative DAM")).toBeNull();

    // folder shows up in the sidebar tree and in the grid, open it from the grid
    const logosFolder = (await within(dialog).findAllByText("Logos")).at(-1)!;
    fireEvent.click(logosFolder);
    const logo = await within(dialog).findByText("logo-primary.svg");
    const select = within(dialog).getByRole("button", { name: "Select" }) as HTMLButtonElement;
    expect(select.disabled).toBe(true);

    fireEvent.click(logo);
    await waitFor(() => expect(select.disabled).toBe(false));
    fireEvent.click(select);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0].map((f: FileItem) => f.name)).toEqual(["logo-primary.svg"]);
  });
});
