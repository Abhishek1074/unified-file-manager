import { useState } from "react";
import type { FileItem } from "@ufm/file-core";
import { formatBytes } from "@ufm/file-core";
import { FileField } from "@ufm/file-ui";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

interface Campaign {
  name: string;
  channel: string;
  launchDate: string;
  creatives: FileItem[];
  brief: FileItem[];
  reports: FileItem[];
}

const EMPTY: Campaign = { name: "", channel: "social", launchDate: "", creatives: [], brief: [], reports: [] };

export function CampaignForm() {
  const [form, setForm] = useState<Campaign>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<Campaign | null>(null);

  const errors = {
    name: !form.name.trim() ? "Give the campaign a name" : "",
    creatives: form.creatives.length === 0 ? "Add at least one creative" : "",
    brief: form.brief.length === 0 ? "The brief is required" : "",
  };
  const valid = Object.values(errors).every((e) => !e);

  const set = <K extends keyof Campaign>(key: K, value: Campaign[K]) => setForm((f) => ({ ...f, [key]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (valid) setSaved(form);
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        New campaign
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Each file field below uses the same picker component, configured with a different context.
      </Typography>

      <Paper variant="outlined" component="form" onSubmit={submit} noValidate sx={{ p: 3 }}>
        <Stack spacing={3}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Campaign name"
              required
              fullWidth
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              error={submitted && !!errors.name}
              helperText={submitted && errors.name}
            />
            <TextField select label="Channel" value={form.channel} onChange={(e) => set("channel", e.target.value)} sx={{ minWidth: 180 }}>
              <MenuItem value="social">Social</MenuItem>
              <MenuItem value="display">Display</MenuItem>
              <MenuItem value="video">Video / TV</MenuItem>
              <MenuItem value="omni">Omnichannel</MenuItem>
            </TextField>
            <TextField
              label="Launch date"
              type="date"
              value={form.launchDate}
              onChange={(e) => set("launchDate", e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ minWidth: 170 }}
            />
          </Stack>

          <FileField
            label="Creatives"
            context="campaign-creatives"
            required
            value={form.creatives}
            onChange={(v) => set("creatives", v)}
            error={submitted && !!errors.creatives}
            helperText={submitted ? errors.creatives : "Pulled from the Creative DAM or past campaigns"}
          />

          <FileField
            label="Brief"
            context="campaign-brief"
            required
            value={form.brief}
            onChange={(v) => set("brief", v)}
            error={submitted && !!errors.brief}
            helperText={submitted ? errors.brief : undefined}
          />

          <FileField
            label="Previous performance reports"
            context="report-attachments"
            value={form.reports}
            onChange={(v) => set("reports", v)}
            helperText="Optional"
          />

          <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
            <Button
              onClick={() => {
                setForm(EMPTY);
                setSubmitted(false);
                setSaved(null);
              }}
            >
              Reset
            </Button>
            <Button type="submit" variant="contained">
              Save campaign
            </Button>
          </Box>
        </Stack>
      </Paper>

      {saved && (
        <Alert severity="success" sx={{ mt: 3 }}>
          <Typography sx={{ fontWeight: 600 }}>"{saved.name}" saved</Typography>
          <Typography variant="body2">
            {saved.creatives.length} creative(s) · {formatBytes(saved.creatives.reduce((s, f) => s + f.size, 0))} total · brief:{" "}
            {saved.brief[0]?.name}
            {saved.reports.length > 0 && ` · ${saved.reports.length} report(s)`}
          </Typography>
        </Alert>
      )}
    </Container>
  );
}
