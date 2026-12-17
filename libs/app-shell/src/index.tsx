import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { createDemoService } from "@ufm/file-core";
import { FileManagerProvider, ufmTheme } from "@ufm/file-ui";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import FolderSpecial from "@mui/icons-material/FolderSpecial";

// every demo app talks to the same set of (mock) storage sources
const service = createDemoService();

export const APPS = [
  { id: "explorer", label: "File Explorer", port: 4200 },
  { id: "campaign-builder", label: "Campaign Builder", port: 4201 },
  { id: "brand-hub", label: "Brand Hub", port: 4202 },
] as const;

export function AppShell({ current, children }: { current: (typeof APPS)[number]["id"]; children: ReactNode }) {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Toolbar variant="dense" sx={{ gap: 1 }}>
          <FolderSpecial color="primary" />
          <Typography sx={{ fontWeight: 700, mr: 3 }}>Unified File Manager</Typography>
          {APPS.map((a) => (
            <Button
              key={a.id}
              size="small"
              href={import.meta.env.DEV ? `http://localhost:${a.port}` : `../${a.id}/`}
              color={a.id === current ? "primary" : "inherit"}
              variant={a.id === current ? "contained" : "text"}
              disableElevation
            >
              {a.label}
            </Button>
          ))}
        </Toolbar>
      </AppBar>
      <Box component="main" sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        {children}
      </Box>
    </Box>
  );
}

/** Mounts an app with the shared theme + file service. */
export function mount(app: ReactNode) {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ThemeProvider theme={ufmTheme}>
        <CssBaseline />
        <FileManagerProvider service={service}>{app}</FileManagerProvider>
      </ThemeProvider>
    </StrictMode>
  );
}
