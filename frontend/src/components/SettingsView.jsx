import React from "react";
import { Box, Button, Chip, Grid, Paper, Typography, useTheme } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

import { MONO_FONT } from "../theme.js";

export default function SettingsView({ config, backendOnline, onRefresh }) {
  const theme = useTheme();
  const m3 = theme.m3;

  const cards = [
    {
      label: "Active Gemini Model",
      value: config?.model || "Unavailable",
      hint: "Configured via GEMINI_MODEL in .env",
      mono: true,
    },
    {
      label: "Backend API Status",
      value: backendOnline ? "Connected" : "Offline",
      hint: "FastAPI server at http://localhost:8000",
      badge: backendOnline
        ? { label: "Healthy", bgcolor: m3.successBg, color: m3.successText }
        : { label: "Unreachable", bgcolor: m3.errorContainer, color: m3.onErrorContainer },
    },
    {
      label: "API Key Configured",
      value: config?.api_key_configured ? "Detected" : "Missing",
      hint: "Checked against GEMINI_API_KEY env variable",
      badge: config?.api_key_configured
        ? { label: "Ready", bgcolor: m3.secondaryFixed, color: m3.onSecondaryFixedVariant }
        : { label: "Action Needed", bgcolor: m3.warningBg, color: m3.warningText },
    },
    {
      label: "Loaded Resources",
      value: `${config?.strategy_count ?? 0} strategies · ${config?.dataset_count ?? 0} cases`,
      hint: "Live counts from prompts.yaml and dataset.jsonl",
      mono: false,
    },
  ];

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
            Settings &amp; Environment
          </Typography>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, mt: 0.5 }}>
            Live configuration retrieved from{" "}
            <Box component="span" sx={{ fontFamily: MONO_FONT }}>
              GET /api/config
            </Box>
          </Typography>
        </Box>
        <Button
          startIcon={<RefreshRoundedIcon />}
          onClick={onRefresh}
          sx={{
            bgcolor: m3.primaryFixed,
            color: m3.onPrimaryFixedVariant,
            fontWeight: 600,
          }}
        >
          Refresh Status
        </Button>
      </Box>

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} key={card.label}>
            <Paper
              sx={{
                p: 3,
                bgcolor: m3.surfaceContainerLowest,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 1.25,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: m3.onSurfaceVariant }}>
                  {card.label}
                </Typography>
                {card.badge && (
                  <Chip
                    size="small"
                    label={card.badge.label}
                    sx={{
                      bgcolor: card.badge.bgcolor,
                      color: card.badge.color,
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      height: 22,
                    }}
                  />
                )}
              </Box>
              <Typography
                sx={{
                  fontSize: "1.25rem",
                  fontWeight: 600,
                  color: m3.onSurface,
                  fontFamily: card.mono ? MONO_FONT : "inherit",
                }}
              >
                {card.value}
              </Typography>
              <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
                {card.hint}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 3, bgcolor: m3.surfaceContainerLowest }}>
        <Typography variant="h6" sx={{ color: m3.onSurface, mb: 1.5 }}>
          Configured Strategies
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {(config?.strategies || []).map((name) => (
            <Chip
              key={name}
              label={name}
              sx={{
                fontFamily: MONO_FONT,
                fontSize: "0.75rem",
                bgcolor: m3.surfaceContainerLow,
                color: m3.onSurface,
              }}
            />
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
