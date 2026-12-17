import { createTheme } from "@mui/material/styles";

/** Shared theme so every app looks the same. Apps can still extend it. */
export const ufmTheme = createTheme({
  palette: {
    primary: { main: "#4f46e5" },
    background: { default: "#f5f6fa" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCard: { defaultProps: { elevation: 0 } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiListItemButton: {
      styleOverrides: { root: { "&.Mui-selected": { backgroundColor: "rgba(79,70,229,.10)" } } },
    },
  },
});
