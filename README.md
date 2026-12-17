# Unified File Manager

Personal project exploring how to give several apps one consistent file experience when files are spread across different storage systems (a DAM, a shared drive, a brand library, an archive...).

Instead of every app building its own upload/browse/select UI against its own storage, there is:

- one **core library** that puts every storage behind the same adapter interface, and
- one **UI library** with a file browser + picker that each app configures with a *context* (which sources, which file types, how many files, single or multi select).

Built as an **Nx monorepo** with React, TypeScript and Material UI.

**Stack:** React 19, TypeScript, Nx, Material UI, Vite, Vitest + Testing Library

## Workspace

```
apps/
  explorer/           standalone file manager (browse every source, preview details, upload)
  campaign-builder/   form that uses the picker for creatives, a brief and reports
  brand-hub/          brand page that uses the picker for logos, guidelines and a moodboard
libs/
  file-core/          types, StorageAdapter interface, FileService, query helpers, demo data
  file-ui/            FileBrowser, FilePickerDialog, FileField, picker contexts, theme
  app-shell/          shared header + providers for the demo apps
```

```
explorer ─────────┐
campaign-builder ─┼─> app-shell ─> file-ui ─> file-core
brand-hub ────────┘
```

Run `npm run graph` to see the Nx project graph.

## How it works

### Storage adapters (`file-core`)

Every source implements `StorageAdapter` (`listFolders`, `listFiles`, `getFile`, optional `upload` / `remove` / `rename`) and declares its capabilities, so read only sources just don't show an upload button. `FileService` registers the adapters and is the only thing the UI talks to.

`FileService.searchAll()` searches every source in parallel and merges the results. If one source fails the others still return, and the failure comes back in `errors` so the UI can show a warning instead of breaking.

The demo uses `MemoryAdapter` with generated data (4 sources, ~100 files, svg thumbnails so it works offline). Swapping in a real backend (S3, SharePoint, Google Drive...) means writing one adapter, the UI doesn't change.

### Context-aware picker (`file-ui`)

Each place that needs a file registers a context:

```ts
"campaign-creatives": {
  title: "Choose campaign creatives",
  accept: ["image", "video"],     // kinds, extensions (".pdf"), mime types or "image/*"
  multiple: true,
  maxFiles: 8,
  maxSize: 100 * 1024 * 1024,
  sources: ["dam", "archive"],
  defaultSource: "dam",
  defaultView: "grid",
}
```

and uses it like this:

```tsx
<FileField label="Creatives" context="campaign-creatives" value={files} onChange={setFiles} />

// or open the dialog directly, with one-off overrides
<FilePickerDialog open context="general" overrides={{ accept: ["image"], sources: ["brand", "dam"] }} ... />
```

The context decides which sources appear, which type filters are offered, which files are greyed out (with a tooltip saying why), the selection limits and the default view. The last folder you were in is remembered per context.

### Components

- `FileBrowser` - source list + lazy loaded folder tree, breadcrumbs, search (current location or all sources), type filters, sorting, grid/list views, "load more" pagination, upload, details panel
- `FilePickerDialog` - `FileBrowser` in pick mode with selection footer; double click to pick in single select mode
- `FileField` - form field that opens the dialog and shows what was picked
- `useFileBrowser` - the state hook behind it all, usable on its own for a custom UI

## Getting started

```bash
npm install

npm run dev            # all three apps
# explorer          -> http://localhost:4200
# campaign-builder  -> http://localhost:4201
# brand-hub         -> http://localhost:4202

npm run dev:explorer   # or just one of them
```

Other commands (all go through Nx, so results are cached):

```bash
npm test               # vitest in file-core and file-ui
npm run typecheck
npm run build
npx nx affected -t test   # only projects touched by your changes
```

## Tests

- `file-core` - mime/accept matching, filtering/sorting/pagination, federated search incl. a failing source, read only sources
- `file-ui` - selection rules per context, and a render test that opens the picker, checks only the context's sources are listed, and picks a file

## TODO
- [ ] real adapters (S3 presigned uploads, Google Drive)
- [ ] drag and drop upload
- [ ] keyboard navigation in the grid
- [ ] virtualised list for very large folders
