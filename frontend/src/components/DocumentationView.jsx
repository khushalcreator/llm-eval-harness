import React from "react";
import { Box, Chip, Grid, Paper, Typography, useTheme } from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import { MONO_FONT } from "../theme.js";

const PIPELINE_STEPS = [
  {
    title: "Inputs",
    files: ["dataset.jsonl", "prompts.yaml"],
    desc: "Labeled customer support emails paired with editable prompt strategy templates.",
  },
  {
    title: "Evaluator Engine",
    files: ["evaluator.py", "schemas.py"],
    desc: "Renders prompts, retries transient rate limits, measures latency & tokens, and validates output.",
  },
  {
    title: "Gemini Structured Outputs",
    files: ["google-genai", "TicketClassification"],
    desc: "Enforces strict JSON matching the Pydantic v2 schema via response_mime_type and response_schema.",
  },
  {
    title: "Outputs & Reporting",
    files: ["REPORT.md", "results.json", "runs_history.json"],
    desc: "Persists markdown summaries and timestamped run snapshots served live to this dashboard.",
  },
];

export default function DocumentationView({ config }) {
  const theme = useTheme();
  const m3 = theme.m3;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box>
        <Typography variant="h4" sx={{ color: m3.onSurface }}>
          Architecture &amp; Documentation
        </Typography>
        <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, mt: 0.5 }}>
          End-to-end evaluation pipeline powering LLM Eval Harness.
        </Typography>
      </Box>

      <Paper sx={{ p: 3, bgcolor: m3.surfaceContainerLowest }}>
        <Typography variant="h6" sx={{ color: m3.onSurface, mb: 2 }}>
          Evaluation Data Flow
        </Typography>
        <Grid container spacing={2} alignItems="stretch">
          {PIPELINE_STEPS.map((step, idx) => (
            <Grid item xs={12} md={3} key={step.title} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  flex: 1,
                  height: "100%",
                  p: 2.5,
                  borderRadius: "16px",
                  bgcolor: m3.surfaceContainerLow,
                  border: `1px solid ${m3.outlineVariant}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.25,
                }}
              >
                <Typography sx={{ fontSize: "0.9rem", fontWeight: 600, color: m3.onSurface }}>
                  {idx + 1}. {step.title}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {step.files.map((file) => (
                    <Chip
                      key={file}
                      size="small"
                      label={file}
                      sx={{
                        fontFamily: MONO_FONT,
                        fontSize: "0.68rem",
                        bgcolor: m3.primaryFixed,
                        color: m3.onPrimaryFixedVariant,
                        height: 22,
                      }}
                    />
                  ))}
                </Box>
                <Typography variant="caption" sx={{ color: m3.onSurfaceVariant, lineHeight: 1.5 }}>
                  {step.desc}
                </Typography>
              </Box>
              {idx < PIPELINE_STEPS.length - 1 && (
                <ArrowForwardRoundedIcon
                  sx={{ color: m3.onSurfaceVariant, display: { xs: "none", md: "block" } }}
                />
              )}
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: m3.surfaceContainerLowest, height: "100%" }}>
            <Typography variant="h6" sx={{ color: m3.onSurface, mb: 1.5 }}>
              Output Schema (Pydantic v2)
            </Typography>
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 2,
                borderRadius: "12px",
                bgcolor: m3.surfaceContainerLow,
                fontFamily: MONO_FONT,
                fontSize: "0.78rem",
                lineHeight: 1.6,
                color: m3.onSurface,
                overflowX: "auto",
              }}
            >
{`class TicketClassification(BaseModel):
    category: Literal[
        "billing",
        "technical",
        "account",
        "feature_request",
    ]
    urgency: Literal["low", "medium", "high"]
    summary: str`}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, bgcolor: m3.surfaceContainerLowest, height: "100%" }}>
            <Typography variant="h6" sx={{ color: m3.onSurface, mb: 1.5 }}>
              Tracked Metrics
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {[
                "Category Accuracy (%) — exact match on predicted ticket category",
                "Urgency Accuracy (%) — exact match on predicted urgency level",
                "Exact Match Accuracy (%) — both category and urgency match ground truth",
                "Schema Validity Rate (%) — responses passing Pydantic v2 validation",
                "Average & p95 Latency (ms) — wall-clock Gemini API response time",
                "Total Tokens — combined prompt and candidate token counts",
              ].map((line) => (
                <Typography key={line} variant="body2" sx={{ color: m3.onSurfaceVariant }}>
                  • {line}
                </Typography>
              ))}
            </Box>
            {config?.model && (
              <Typography variant="caption" sx={{ color: m3.onSurfaceVariant, display: "block", mt: 2 }}>
                Active model:{" "}
                <Box component="span" sx={{ fontFamily: MONO_FONT, color: m3.onSurface }}>
                  {config.model}
                </Box>
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
