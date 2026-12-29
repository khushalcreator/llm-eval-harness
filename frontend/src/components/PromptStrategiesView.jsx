import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import { MONO_FONT } from "../theme.js";

export default function PromptStrategiesView({ prompts, onSavePrompts, onError }) {
  const theme = useTheme();
  const m3 = theme.m3;
  const [draft, setDraft] = useState(prompts || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(prompts || {});
  }, [prompts]);

  const strategyEntries = Object.entries(draft);

  const handleChange = (key, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSavePrompts(draft);
    } catch (err) {
      onError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ color: m3.onSurface }}>
            Prompt Strategies
          </Typography>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, mt: 0.5 }}>
            Edit templates stored in{" "}
            <Box component="span" sx={{ fontFamily: MONO_FONT }}>
              prompts.yaml
            </Box>
            . Use{" "}
            <Box component="span" sx={{ fontFamily: MONO_FONT }}>
              {"{input_text}"}
            </Box>{" "}
            as the email placeholder.
          </Typography>
        </Box>
        <Button
          variant="contained"
          disabled={saving || strategyEntries.length === 0}
          onClick={handleSave}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveRoundedIcon />}
          sx={{
            bgcolor: m3.primaryContainer,
            color: m3.onPrimary,
            fontWeight: 600,
          }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </Box>

      {strategyEntries.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: "center", bgcolor: m3.surfaceContainerLowest }}>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant }}>
            No prompt strategies loaded from the backend.
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {strategyEntries.map(([key, config]) => {
            const templateText = config?.template || "";
            return (
              <Paper
                key={key}
                sx={{
                  p: 3,
                  bgcolor: m3.surfaceContainerLowest,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                      <Typography variant="h6" sx={{ color: m3.onSurface }}>
                        {config?.label || key}
                      </Typography>
                      <Chip
                        size="small"
                        label={key}
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: "0.7rem",
                          bgcolor: m3.primaryFixed,
                          color: m3.onPrimaryFixedVariant,
                          height: 22,
                        }}
                      />
                    </Box>
                    {config?.description && (
                      <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
                        {config.description}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    size="small"
                    label={`${templateText.length} chars`}
                    className="tabular-nums"
                    sx={{
                      bgcolor: m3.surfaceContainerLow,
                      color: m3.onSurfaceVariant,
                      fontFamily: MONO_FONT,
                      fontSize: "0.7rem",
                    }}
                  />
                </Box>

                <TextField
                  multiline
                  minRows={7}
                  maxRows={18}
                  fullWidth
                  value={templateText}
                  onChange={(event) => handleChange(key, "template", event.target.value)}
                  InputProps={{
                    sx: {
                      fontFamily: MONO_FONT,
                      fontSize: "0.82rem",
                      lineHeight: 1.6,
                      borderRadius: "12px",
                      bgcolor: m3.surfaceContainerLow,
                    },
                  }}
                />
              </Paper>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
