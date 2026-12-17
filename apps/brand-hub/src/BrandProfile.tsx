import { useState } from "react";
import type { FileItem } from "@ufm/file-core";
import { FileField, FilePickerDialog } from "@ufm/file-ui";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CollectionsOutlined from "@mui/icons-material/CollectionsOutlined";

// one-off variation of a preset: images only, from two sources
const IMAGERY_OVERRIDES = {
  title: "Browse approved imagery",
  description: "Images from the Brand Library and Creative DAM",
  accept: ["image"],
  sources: ["brand", "dam"],
  maxFiles: 12,
};

export function BrandProfile() {
  const [logo, setLogo] = useState<FileItem[]>([]);
  const [docs, setDocs] = useState<FileItem[]>([]);
  const [moodboard, setMoodboard] = useState<FileItem[]>([]);
  const [browsing, setBrowsing] = useState(false);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Brand profile
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Same picker as the campaign builder, but this team only sees brand-approved sources.
      </Typography>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "320px 1fr" }, gap: 3, alignItems: "start" }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Box
            sx={{
              height: 180,
              mb: 2,
              borderRadius: 2,
              bgcolor: "grey.100",
              display: "grid",
              placeItems: "center",
              overflow: "hidden",
            }}
          >
            {logo[0]?.thumbnailUrl ? (
              <Box component="img" src={logo[0].thumbnailUrl} alt="Selected logo" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <Typography color="text.secondary">No logo yet</Typography>
            )}
          </Box>
          <FileField label="Primary logo" context="brand-logo" value={logo} onChange={setLogo} />
        </Paper>

        <Stack spacing={3}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <FileField label="Guidelines & templates" context="brand-docs" value={docs} onChange={setDocs} />
          </Paper>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
              <Typography variant="subtitle2" sx={{ flex: 1 }}>
                Moodboard ({moodboard.length})
              </Typography>
              <Button startIcon={<CollectionsOutlined />} variant="outlined" onClick={() => setBrowsing(true)}>
                Browse imagery
              </Button>
            </Stack>
            {moodboard.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Pick a few reference images to build a moodboard.
              </Typography>
            ) : (
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 1 }}>
                {moodboard.map((f) => (
                  <Box
                    key={f.id}
                    component="img"
                    src={f.thumbnailUrl}
                    alt={f.name}
                    title={f.name}
                    sx={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 1.5 }}
                  />
                ))}
              </Box>
            )}
          </Paper>
        </Stack>
      </Box>

      <FilePickerDialog
        open={browsing}
        context="general"
        overrides={IMAGERY_OVERRIDES}
        initialSelection={moodboard}
        onClose={() => setBrowsing(false)}
        onSelect={setMoodboard}
      />
    </Container>
  );
}
