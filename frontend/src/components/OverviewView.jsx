import React, { Fragment, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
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
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import ScheduleRoundedIcon from "@mui/icons-material/ScheduleRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import TokenRoundedIcon from "@mui/icons-material/TokenRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { MONO_FONT } from "../theme.js";

function formatTimestamp(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function JsonDiffCard({ title, badgeLabel, badgeBg, badgeColor, data, expected, errorMessage, borderColor, m3 }) {
  const fields = ["category", "urgency", "summary"];
  const isPrediction = Boolean(expected);

  return (
    <Box
      sx={{
        bgcolor: m3.surfaceContainerLowest,
        borderRadius: "12px",
        p: 2,
        border: `1px solid ${borderColor || m3.outlineVariant}`,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        height: "100%",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: m3.onSurfaceVariant }}>
          {title}
        </Typography>
        <Box
          component="span"
          sx={{
            px: 1.25,
            py: 0.25,
            borderRadius: 9999,
            bgcolor: badgeBg,
            color: badgeColor,
            fontSize: "0.7rem",
            fontWeight: 600,
          }}
        >
          {badgeLabel}
        </Box>
      </Box>

      {data ? (
        <Box
          component="pre"
          sx={{
            m: 0,
            p: 1.5,
            borderRadius: "8px",
            bgcolor: m3.surfaceContainerLow,
            fontFamily: MONO_FONT,
            fontSize: "0.75rem",
            lineHeight: 1.65,
            color: m3.onSurface,
            overflowX: "auto",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {"{\n"}
          {fields.map((field, index) => {
            const value = data[field] ?? "";
            const isMismatch =
              isPrediction &&
              (field === "category" || field === "urgency") &&
              value !== expected[field];
            const comma = index < fields.length - 1 ? "," : "";
            return (
              <Box
                key={field}
                component="span"
                sx={{
                  display: "block",
                  px: 0.75,
                  mx: -0.75,
                  borderRadius: "4px",
                  bgcolor: isMismatch ? m3.diffHighlightBg : "transparent",
                  color: isMismatch ? m3.error : m3.onSurface,
                  fontWeight: isMismatch ? 600 : 400,
                }}
              >
                {`  "${field}": ${JSON.stringify(value)}${comma}`}
              </Box>
            );
          })}
          {"}"}
        </Box>
      ) : (
        <Box
          sx={{
            p: 1.5,
            borderRadius: "8px",
            bgcolor: m3.errorContainer,
            color: m3.onErrorContainer,
            fontFamily: MONO_FONT,
            fontSize: "0.75rem",
            wordBreak: "break-word",
          }}
        >
          {errorMessage || "No valid structured JSON returned."}
        </Box>
      )}
    </Box>
  );
}

export default function OverviewView({ results, config, running, onRunEvaluation }) {
  const theme = useTheme();
  const m3 = theme.m3;
  const [filter, setFilter] = useState("all");
  const [expandedCaseId, setExpandedCaseId] = useState(null);
  const [selectedStrategy, setSelectedStrategy] = useState(null);

  const strategyNames = useMemo(() => {
    if (!results?.strategies) return [];
    return Object.keys(results.strategies);
  }, [results]);

  const accuracyData = useMemo(() => {
    if (!results?.strategies) return [];
    return Object.values(results.strategies).map((strategy) => ({
      name: strategy.name,
      Category: strategy.metrics.category_accuracy,
      Urgency: strategy.metrics.urgency_accuracy,
      "Exact Match": strategy.metrics.exact_match_accuracy,
    }));
  }, [results]);

  const efficiencyData = useMemo(() => {
    if (!results?.strategies) return [];
    return Object.values(results.strategies).map((strategy) => ({
      name: strategy.name,
      "Avg Latency (ms)": strategy.metrics.avg_latency_ms,
      "Total Tokens": strategy.metrics.total_tokens,
    }));
  }, [results]);

  const filteredCases = useMemo(() => {
    const rows = results?.cases_comparison || [];
    if (filter === "mismatch") return rows.filter((row) => !row.all_matched);
    if (filter === "match") return rows.filter((row) => row.all_matched);
    return rows;
  }, [results, filter]);

  if (!results) {
    return (
      <Paper
        sx={{
          p: { xs: 4, sm: 8 },
          borderRadius: "24px",
          bgcolor: m3.surfaceContainerLowest,
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2.5,
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "20px",
            bgcolor: m3.primaryFixed,
            color: m3.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ScienceRoundedIcon sx={{ fontSize: 32 }} />
        </Box>
        <Box>
          <Typography variant="h4" sx={{ color: m3.onSurface, mb: 1 }}>
            No evaluation results yet
          </Typography>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, maxWidth: 460, mx: "auto" }}>
            Run a live benchmark against{" "}
            <Box component="span" sx={{ fontFamily: MONO_FONT, color: m3.onSurface }}>
              {config?.model || "Gemini"}
            </Box>{" "}
            across {config?.strategy_count ?? 0} prompt strategies and {config?.dataset_count ?? 0}{" "}
            support ticket test cases.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          disabled={running}
          onClick={onRunEvaluation}
          startIcon={
            running ? <CircularProgress size={18} color="inherit" /> : <PlayArrowRoundedIcon />
          }
          sx={{
            bgcolor: m3.primaryContainer,
            color: m3.onPrimary,
            px: 3.5,
            py: 1.25,
            fontWeight: 600,
          }}
        >
          {running ? "Running Benchmark..." : "Run Evaluation"}
        </Button>
      </Paper>
    );
  }

  const summary = results.summary;
  const activeInspectStrategy =
    selectedStrategy && strategyNames.includes(selectedStrategy)
      ? selectedStrategy
      : results.winner || strategyNames[0];
  const allCasesCount = results.cases_comparison?.length || 0;
  const mismatchCount = (results.cases_comparison || []).filter((r) => !r.all_matched).length;
  const passedCount = allCasesCount - mismatchCount;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "flex-end" },
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ color: m3.onSurface }}>
            Support Ticket Triage Benchmark
          </Typography>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, mt: 0.5 }}>
            Comparing {results.strategy_count} prompt strategies across {results.dataset_count} test
            cases · Run{" "}
            <Box component="span" sx={{ fontFamily: MONO_FONT }}>
              #{results.run_id}
            </Box>
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, color: m3.onSurfaceVariant }}>
          <ScheduleRoundedIcon sx={{ fontSize: 16 }} />
          <Typography variant="caption">{formatTimestamp(results.timestamp)}</Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 1.5,
              bgcolor: m3.surfaceContainerLowest,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: m3.onSurfaceVariant }}>
                Best Strategy
              </Typography>
              <Chip
                label="Winner"
                size="small"
                sx={{
                  bgcolor: m3.primaryFixed,
                  color: m3.onPrimaryFixedVariant,
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  height: 22,
                }}
              />
            </Box>
            <Typography
              sx={{
                fontFamily: MONO_FONT,
                fontSize: "1.4rem",
                fontWeight: 600,
                color: m3.onSurface,
                wordBreak: "break-word",
              }}
            >
              {summary.best_strategy}
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
              Highest exact match accuracy
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 1.5,
              bgcolor: m3.surfaceContainerLowest,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: m3.onSurfaceVariant }}>
                Top Exact Match
              </Typography>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.35,
                  px: 1,
                  py: 0.25,
                  borderRadius: 9999,
                  bgcolor: m3.secondaryFixed,
                  color: m3.onSecondaryFixedVariant,
                  fontSize: "0.7rem",
                  fontWeight: 600,
                }}
              >
                <TrendingUpRoundedIcon sx={{ fontSize: 13 }} />
                {summary.exact_match_delta >= 0 ? `+${summary.exact_match_delta}%` : `${summary.exact_match_delta}%`}
              </Box>
            </Box>
            <Typography
              className="tabular-nums"
              sx={{ fontSize: "1.75rem", fontWeight: 600, color: m3.onSurface }}
            >
              {summary.top_exact_match.toFixed(1)}%
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
              {summary.exact_matches} of {summary.total_cases} cases matched
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 1.5,
              bgcolor: m3.surfaceContainerLowest,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: m3.onSurfaceVariant }}>
                Avg Latency
              </Typography>
              <SpeedRoundedIcon sx={{ fontSize: 20, color: m3.onSurfaceVariant }} />
            </Box>
            <Typography
              className="tabular-nums"
              sx={{ fontSize: "1.75rem", fontWeight: 600, color: m3.onSurface }}
            >
              {summary.avg_latency_ms.toFixed(1)} ms
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
              p95 latency: {summary.p95_latency_ms.toFixed(1)} ms
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 1.5,
              bgcolor: m3.surfaceContainerLowest,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: m3.onSurfaceVariant }}>
                Total Tokens
              </Typography>
              <TokenRoundedIcon sx={{ fontSize: 20, color: m3.onSurfaceVariant }} />
            </Box>
            <Typography
              className="tabular-nums"
              sx={{ fontSize: "1.75rem", fontWeight: 600, color: m3.onSurface }}
            >
              {summary.total_tokens.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
              Across all {summary.total_evaluations} evaluations
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: 3, bgcolor: m3.surfaceContainerLowest, height: "100%" }}>
            <Typography variant="h6" sx={{ color: m3.onSurface }}>
              Accuracy Comparison
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant, display: "block", mb: 2.5 }}>
              Category, Urgency, and Exact Match % by strategy
            </Typography>
            <Box sx={{ width: "100%", height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={accuracyData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke={m3.outlineVariant} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: m3.onSurfaceVariant, fontSize: 12, fontFamily: MONO_FONT }}
                    axisLine={{ stroke: m3.outlineVariant }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: m3.onSurfaceVariant, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: m3.surfaceContainerLowest,
                      borderColor: m3.outlineVariant,
                      borderRadius: 12,
                      color: m3.onSurface,
                    }}
                    formatter={(value) => [`${value}%`, undefined]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                  <Bar dataKey="Category" fill={m3.primaryContainer} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Urgency" fill={m3.secondaryContainer} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Exact Match" fill={m3.primaryFixedDim} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: 3, bgcolor: m3.surfaceContainerLowest, height: "100%" }}>
            <Typography variant="h6" sx={{ color: m3.onSurface }}>
              Efficiency Tradeoff
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant, display: "block", mb: 2.5 }}>
              Average Latency (ms) &amp; Total Tokens per strategy
            </Typography>
            <Box sx={{ width: "100%", height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={efficiencyData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke={m3.outlineVariant} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: m3.onSurfaceVariant, fontSize: 12, fontFamily: MONO_FONT }}
                    axisLine={{ stroke: m3.outlineVariant }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: m3.onSurfaceVariant, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fill: m3.onSurfaceVariant, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: m3.surfaceContainerLowest,
                      borderColor: m3.outlineVariant,
                      borderRadius: 12,
                      color: m3.onSurface,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                  <Bar
                    yAxisId="left"
                    dataKey="Avg Latency (ms)"
                    fill={m3.primaryContainer}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="Total Tokens"
                    fill={m3.tertiaryFixedDim}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ bgcolor: m3.surfaceContainerLowest, overflow: "hidden" }}>
        <Box
          sx={{
            p: 3,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
            borderBottom: `1px solid ${m3.outlineVariant}`,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ color: m3.onSurface }}>
              Test Case Results &amp; Mismatch Inspector
            </Typography>
            <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
              Click any row to inspect raw email input alongside Expected vs. Predicted JSON
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {[
              { id: "all", label: `All (${allCasesCount})` },
              { id: "mismatch", label: `Mismatches Only (${mismatchCount})` },
              { id: "match", label: `Passed (${passedCount})` },
            ].map((chip) => {
              const active = filter === chip.id;
              return (
                <Chip
                  key={chip.id}
                  label={chip.label}
                  onClick={() => setFilter(chip.id)}
                  sx={{
                    bgcolor: active ? m3.primaryFixed : m3.surfaceContainerLow,
                    color: active ? m3.onPrimaryFixedVariant : m3.onSurfaceVariant,
                    fontSize: "0.75rem",
                    fontWeight: active ? 600 : 500,
                    "&:hover": {
                      bgcolor: active ? m3.primaryFixed : m3.surfaceContainer,
                    },
                  }}
                />
              );
            })}
          </Box>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: m3.surfaceContainerLow }}>
                <TableCell sx={{ py: 1.75, px: 3, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Case ID
                </TableCell>
                <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Email Snippet
                </TableCell>
                <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Expected
                </TableCell>
                {strategyNames.map((sname) => (
                  <TableCell key={sname} sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                    {results.strategies[sname]?.label || sname}
                  </TableCell>
                ))}
                <TableCell align="right" sx={{ py: 1.75, px: 3, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Status
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4 + strategyNames.length} sx={{ py: 5, textAlign: "center" }}>
                    <Typography variant="body2" sx={{ color: m3.onSurfaceVariant }}>
                      No test cases match the selected filter.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCases.map((row) => {
                  const isExpanded = expandedCaseId === row.id;
                  const activeOutcome = row.predictions?.[activeInspectStrategy];
                  return (
                    <Fragment key={row.id}>
                      <TableRow
                        hover
                        onClick={() => setExpandedCaseId(isExpanded ? null : row.id)}
                        sx={{
                          cursor: "pointer",
                          bgcolor: isExpanded ? m3.rowSelected : "transparent",
                          "&:hover": { bgcolor: m3.rowHover },
                        }}
                      >
                        <TableCell
                          sx={{
                            py: 1.75,
                            px: 3,
                            fontFamily: MONO_FONT,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            color: isExpanded ? m3.primary : m3.onSurface,
                          }}
                        >
                          {row.id}
                        </TableCell>
                        <TableCell
                          sx={{
                            py: 1.75,
                            maxWidth: 260,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            color: m3.onSurfaceVariant,
                          }}
                        >
                          {row.input_text}
                        </TableCell>
                        <TableCell sx={{ py: 1.75, fontFamily: MONO_FONT, fontSize: "0.75rem" }}>
                          {row.expected.category} / {row.expected.urgency}
                        </TableCell>
                        {strategyNames.map((sname) => {
                          const outcome = row.predictions?.[sname];
                          const label = outcome?.predicted
                            ? `${outcome.predicted.category} / ${outcome.predicted.urgency}`
                            : "error";
                          return (
                            <TableCell
                              key={sname}
                              sx={{
                                py: 1.75,
                                fontFamily: MONO_FONT,
                                fontSize: "0.75rem",
                                color: outcome?.exact_match ? m3.onSurface : m3.error,
                                fontWeight: outcome?.exact_match ? 400 : 600,
                              }}
                            >
                              {label}
                            </TableCell>
                          );
                        })}
                        <TableCell align="right" sx={{ py: 1.75, px: 3 }}>
                          <Chip
                            size="small"
                            label={row.all_matched ? "Match" : "Mismatch"}
                            sx={{
                              bgcolor: row.all_matched ? m3.secondaryFixed : m3.errorContainer,
                              color: row.all_matched ? m3.onSecondaryFixedVariant : m3.onErrorContainer,
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              height: 22,
                            }}
                          />
                        </TableCell>
                      </TableRow>

                      {isExpanded && (
                        <TableRow sx={{ bgcolor: m3.surfaceContainerLow }}>
                          <TableCell colSpan={4 + strategyNames.length} sx={{ p: 3 }}>
                            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1, mb: 2 }}>
                              <Typography variant="caption" sx={{ color: m3.onSurfaceVariant, mr: 0.5 }}>
                                Inspect strategy prediction:
                              </Typography>
                              {strategyNames.map((sname) => {
                                const isSel = activeInspectStrategy === sname;
                                const match = row.predictions?.[sname]?.exact_match;
                                return (
                                  <Chip
                                    key={sname}
                                    size="small"
                                    label={sname}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      setSelectedStrategy(sname);
                                    }}
                                    sx={{
                                      fontFamily: MONO_FONT,
                                      fontSize: "0.7rem",
                                      bgcolor: isSel ? m3.primaryFixed : m3.surfaceContainerLowest,
                                      color: isSel
                                        ? m3.onPrimaryFixedVariant
                                        : match
                                        ? m3.onSurfaceVariant
                                        : m3.error,
                                      border: `1px solid ${m3.outlineVariant}`,
                                    }}
                                  />
                                );
                              })}
                            </Box>

                            <Grid container spacing={2}>
                              <Grid item xs={12} lg={4}>
                                <Box
                                  sx={{
                                    bgcolor: m3.surfaceContainerLowest,
                                    borderRadius: "12px",
                                    p: 2,
                                    border: `1px solid ${m3.outlineVariant}`,
                                    height: "100%",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 1.5,
                                  }}
                                >
                                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                    <Typography
                                      sx={{ fontSize: "0.75rem", fontWeight: 600, color: m3.onSurfaceVariant }}
                                    >
                                      Raw Customer Email ({row.id})
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: m3.onSurfaceVariant }}>
                                      Input
                                    </Typography>
                                  </Box>
                                  <Typography
                                    variant="body2"
                                    sx={{ color: m3.onSurface, lineHeight: 1.6 }}
                                  >
                                    {row.input_text}
                                  </Typography>
                                </Box>
                              </Grid>

                              <Grid item xs={12} lg={4}>
                                <JsonDiffCard
                                  title="Expected JSON"
                                  badgeLabel="Ground Truth"
                                  badgeBg={m3.secondaryFixed}
                                  badgeColor={m3.onSecondaryFixedVariant}
                                  data={row.expected}
                                  m3={m3}
                                />
                              </Grid>

                              <Grid item xs={12} lg={4}>
                                <JsonDiffCard
                                  title={`Predicted JSON (${activeInspectStrategy})`}
                                  badgeLabel={activeOutcome?.exact_match ? "Exact Match" : "Mismatch"}
                                  badgeBg={
                                    activeOutcome?.exact_match
                                      ? m3.successBg
                                      : m3.errorContainer
                                  }
                                  badgeColor={
                                    activeOutcome?.exact_match
                                      ? m3.successText
                                      : m3.onErrorContainer
                                  }
                                  data={activeOutcome?.predicted}
                                  expected={row.expected}
                                  errorMessage={activeOutcome?.error}
                                  borderColor={
                                    activeOutcome?.exact_match
                                      ? m3.outlineVariant
                                      : m3.error
                                  }
                                  m3={m3}
                                />
                              </Grid>
                            </Grid>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
