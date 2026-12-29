import React from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";

import { MONO_FONT } from "../theme.js";

function formatTimestamp(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function EvaluationRunsView({ runs, running, onSelectRun, onRunEvaluation }) {
  const theme = useTheme();
  const m3 = theme.m3;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box>
        <Typography variant="h4" sx={{ color: m3.onSurface }}>
          Evaluation Runs
        </Typography>
        <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, mt: 0.5 }}>
          Chronological benchmark history loaded from{" "}
          <Box component="span" sx={{ fontFamily: MONO_FONT }}>
            runs_history.json
          </Box>
          . Click any row to load its full report in Overview.
        </Typography>
      </Box>

      {!runs || runs.length === 0 ? (
        <Paper
          sx={{
            p: { xs: 4, sm: 7 },
            borderRadius: "24px",
            bgcolor: m3.surfaceContainerLowest,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "18px",
              bgcolor: m3.primaryFixed,
              color: m3.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HistoryRoundedIcon fontSize="large" />
          </Box>
          <Typography variant="h5" sx={{ color: m3.onSurface }}>
            No past runs recorded
          </Typography>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, maxWidth: 420 }}>
            Trigger your first live Gemini evaluation to store timestamped benchmark snapshots and
            compare prompt strategies over time.
          </Typography>
          <Button
            variant="contained"
            disabled={running}
            onClick={onRunEvaluation}
            startIcon={
              running ? <CircularProgress size={16} color="inherit" /> : <PlayArrowRoundedIcon />
            }
            sx={{
              bgcolor: m3.primaryContainer,
              color: m3.onPrimary,
              mt: 1,
              fontWeight: 600,
            }}
          >
            {running ? "Running..." : "Run Evaluation"}
          </Button>
        </Paper>
      ) : (
        <Paper sx={{ bgcolor: m3.surfaceContainerLowest, overflow: "hidden" }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: m3.surfaceContainerLow }}>
                  <TableCell sx={{ py: 1.75, px: 3, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Run ID
                  </TableCell>
                  <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Timestamp
                  </TableCell>
                  <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Model
                  </TableCell>
                  <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Winning Strategy
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Top Exact Match
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Avg Latency (ms)
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.75, px: 3, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    Total Tokens
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {runs.map((run) => (
                  <TableRow
                    key={run.run_id}
                    hover
                    onClick={() => onSelectRun(run)}
                    sx={{ cursor: "pointer", "&:hover": { bgcolor: m3.rowHover } }}
                  >
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 3,
                        fontFamily: MONO_FONT,
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        color: m3.primary,
                      }}
                    >
                      {run.run_id}
                    </TableCell>
                    <TableCell sx={{ py: 1.75, color: m3.onSurfaceVariant, fontSize: "0.8125rem" }}>
                      {formatTimestamp(run.timestamp)}
                    </TableCell>
                    <TableCell sx={{ py: 1.75, fontFamily: MONO_FONT, fontSize: "0.75rem" }}>
                      {run.model}
                    </TableCell>
                    <TableCell sx={{ py: 1.75 }}>
                      <Chip
                        size="small"
                        label={run.summary?.best_strategy || run.winner}
                        sx={{
                          fontFamily: MONO_FONT,
                          fontSize: "0.7rem",
                          bgcolor: m3.primaryFixed,
                          color: m3.onPrimaryFixedVariant,
                          height: 22,
                        }}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      className="tabular-nums"
                      sx={{ py: 1.75, fontWeight: 600, color: m3.onSurface }}
                    >
                      {(run.summary?.top_exact_match ?? 0).toFixed(1)}%
                    </TableCell>
                    <TableCell
                      align="right"
                      className="tabular-nums"
                      sx={{ py: 1.75, color: m3.onSurfaceVariant }}
                    >
                      {(run.summary?.avg_latency_ms ?? 0).toFixed(1)}
                    </TableCell>
                    <TableCell
                      align="right"
                      className="tabular-nums"
                      sx={{ py: 1.75, px: 3, color: m3.onSurfaceVariant }}
                    >
                      {(run.summary?.total_tokens ?? 0).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
}
