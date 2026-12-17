import { AppShell, mount } from "@ufm/app-shell";
import { FileBrowser, resolveContext } from "@ufm/file-ui";

// the standalone explorer uses the generic context: every source, every file type
const config = resolveContext("general");

mount(
  <AppShell current="explorer">
    <FileBrowser config={config} mode="manage" height="calc(100vh - 49px)" />
  </AppShell>
);
