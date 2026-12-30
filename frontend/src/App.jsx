import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Snackbar,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import PlayCircleRoundedIcon from "@mui/icons-material/PlayCircleRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";

import { api } from "./api.js";
import { buildM3Theme, MONO_FONT } from "./theme.js";
import OverviewView from "./components/OverviewView.jsx";
import PromptStrategiesView from "./components/PromptStrategiesView.jsx";
import DatasetsView from "./components/DatasetsView.jsx";
import EvaluationRunsView from "./components/EvaluationRunsView.jsx";
import DocumentationView from "./components/DocumentationView.jsx";
import SettingsView from "./components/SettingsView.jsx";

const DRAWER_WIDTH = 264;

const PRIMARY_NAV = [
  { id: "overview", label: "Overview", icon: DashboardRoundedIcon },
  { id: "prompts", label: "Prompt Strategies", icon: TuneRoundedIcon },
  { id: "datasets", label: "Datasets", icon: StorageRoundedIcon },
  { id: "runs", label: "Evaluation Runs", icon: PlayCircleRoundedIcon },
];

const FOOTER_NAV = [
  { id: "docs", label: "Documentation", icon: MenuBookRoundedIcon },
  { id: "settings", label: "Settings", icon: SettingsRoundedIcon },
];

export default function App() {
  const [mode, setMode] = useState("light");
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [config, setConfig] = useState(null);
  const [prompts, setPrompts] = useState({});
  const [dataset, setDataset] = useState([]);
  const [results, setResults] = useState(null);
  const [runs, setRuns] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [running, setRunning] = useState(false);
  const [runToken, setRunToken] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const theme = useMemo(() => buildM3Theme(mode), [mode]);
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));
  const m3 = theme.m3;

  const notify = useCallback((message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [cfgData, promptsData, datasetData, resultsData, runsData] = await Promise.all([
        api.getConfig(),
        api.getPrompts(),
        api.getDataset(),
        api.getResults(),
        api.getRuns(),
      ]);
      setConfig(cfgData);
      setPrompts(promptsData);
      setDataset(datasetData);
      setResults(resultsData);
      setRuns(runsData);
      setBackendOnline(true);
    } catch (err) {
      setBackendOnline(false);
      notify(`Backend connection error: ${err.message}`, "error");
    } finally {
      setLoadingInitial(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleRunEvaluation = () => setRunToken("");

  const submitEvaluation = async (event) => {
    event.preventDefault();
    const token = runToken?.trim();
    if (!token || running) return;
    setRunToken(null);
    setRunning(true);
    try {
      const runResult = await api.runEvaluation(token);
      setResults(runResult);
      setRuns((prev) => [runResult, ...prev.filter((r) => r.run_id !== runResult.run_id)]);
      setActiveTab("overview");
      notify(`Completed run ${runResult.run_id} (${runResult.summary.top_exact_match.toFixed(1)}% top exact match).`);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setRunning(false);
    }
  };

  const handleSelectRun = useCallback((run) => {
    setResults(run);
    setActiveTab("overview");
    notify(`Loaded run ${run.run_id}.`, "info");
  }, [notify]);

  const handleSavePrompts = useCallback(
    async (updatedPrompts) => {
      const res = await api.savePrompts(updatedPrompts);
      setPrompts(res.prompts);
      const cfgData = await api.getConfig();
      setConfig(cfgData);
      notify("Prompt strategies saved to prompts.yaml.");
    },
    [notify]
  );

  const handleAddDatasetCase = useCallback(
    async (testCase) => {
      await api.addDatasetCase(testCase);
      const [updatedDataset, cfgData] = await Promise.all([api.getDataset(), api.getConfig()]);
      setDataset(updatedDataset);
      setConfig(cfgData);
      notify(`Added test case ${testCase.id}.`);
    },
    [notify]
  );

  const handleDeleteDatasetCase = useCallback(
    async (caseId) => {
      await api.deleteDatasetCase(caseId);
      const [updatedDataset, cfgData] = await Promise.all([api.getDataset(), api.getConfig()]);
      setDataset(updatedDataset);
      setConfig(cfgData);
      notify(`Removed test case ${caseId}.`, "info");
    },
    [notify]
  );

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <ListItemButton
        key={item.id}
        selected={isActive}
        onClick={() => {
          setActiveTab(item.id);
          if (!isDesktop) setMobileOpen(false);
        }}
        sx={{
          borderRadius: 9999,
          px: 2,
          py: 1.1,
          mb: 0.5,
          color: isActive ? m3.primary : m3.onSurfaceVariant,
          bgcolor: isActive ? m3.primaryFixed : "transparent",
          "&:hover": {
            bgcolor: isActive ? m3.primaryFixed : m3.surfaceContainer,
            color: isActive ? m3.primary : m3.onSurface,
          },
          "&.Mui-selected": {
            bgcolor: m3.primaryFixed,
            color: m3.primary,
          },
          "&.Mui-selected:hover": {
            bgcolor: m3.primaryFixed,
          },
        }}
      >
        <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
          <Icon fontSize="small" />
        </ListItemIcon>
        <ListItemText
          primary={item.label}
          primaryTypographyProps={{
            fontSize: "0.875rem",
            fontWeight: isActive ? 600 : 500,
          }}
        />
      </ListItemButton>
    );
  };

  const sidebarContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100%",
        px: 2,
        py: 3,
        bgcolor: m3.surfaceContainerLow,
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: "12px",
              bgcolor: m3.primaryContainer,
              color: m3.onPrimary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <ScienceRoundedIcon fontSize="small" />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: "0.95rem",
                fontWeight: 600,
                color: m3.onSurface,
                lineHeight: 1.25,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              LLM Eval Harness
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: m3.onSurfaceVariant,
                display: "block",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Prompt Strategy Benchmarking
            </Typography>
          </Box>
        </Box>

        <Button
          fullWidth
          startIcon={running ? <CircularProgress size={16} color="inherit" /> : <AddRoundedIcon />}
          disabled={running}
          onClick={handleRunEvaluation}
          sx={{
            py: 1.15,
            bgcolor: m3.primaryFixed,
            color: m3.onPrimaryFixedVariant,
            fontWeight: 600,
            "&:hover": {
              bgcolor: m3.primaryFixedDim,
              color: mode === "dark" ? "#111318" : m3.onPrimaryFixedVariant,
            },
          }}
        >
          {running ? "Evaluating..." : "New Benchmark"}
        </Button>

        <List disablePadding>{PRIMARY_NAV.map(renderNavItem)}</List>
      </Box>

      <Box>
        <Divider sx={{ mb: 1.5, borderColor: m3.outlineVariant }} />
        <List disablePadding>{FOOTER_NAV.map(renderNavItem)}</List>
      </Box>
    </Box>
  );

  const renderContent = () => {
    if (loadingInitial) {
      return (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 360 }}>
          <CircularProgress />
        </Box>
      );
    }

    switch (activeTab) {
      case "overview":
        return (
          <OverviewView
            results={results}
            config={config}
            running={running}
            onRunEvaluation={handleRunEvaluation}
          />
        );
      case "prompts":
        return (
          <PromptStrategiesView
            prompts={prompts}
            onSavePrompts={handleSavePrompts}
            onError={(msg) => notify(msg, "error")}
          />
        );
      case "datasets":
        return (
          <DatasetsView
            dataset={dataset}
            onAddCase={handleAddDatasetCase}
            onDeleteCase={handleDeleteDatasetCase}
            onError={(msg) => notify(msg, "error")}
          />
        );
      case "runs":
        return (
          <EvaluationRunsView
            runs={runs}
            running={running}
            onSelectRun={handleSelectRun}
            onRunEvaluation={handleRunEvaluation}
          />
        );
      case "docs":
        return <DocumentationView config={config} />;
      case "settings":
        return (
          <SettingsView
            config={config}
            backendOnline={backendOnline}
            onRefresh={refreshAll}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: m3.surface }}>
        {isDesktop ? (
          <Box
            component="aside"
            sx={{
              width: DRAWER_WIDTH,
              flexShrink: 0,
              borderRight: `1px solid ${m3.outlineVariant}`,
              position: "sticky",
              top: 0,
              height: "100vh",
            }}
          >
            {sidebarContent}
          </Box>
        ) : (
          <Drawer
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            PaperProps={{
              sx: {
                width: DRAWER_WIDTH,
                borderRadius: 0,
                border: "none",
              },
            }}
          >
            {sidebarContent}
          </Drawer>
        )}

        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Box
            component="header"
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 20,
              bgcolor: m3.surfaceContainerLowest,
              borderBottom: `1px solid ${m3.outlineVariant}`,
              px: { xs: 2, sm: 4 },
              py: 1.75,
            }}
          >
            <Box
              sx={{
                maxWidth: 1280,
                mx: "auto",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                {!isDesktop && (
                  <IconButton onClick={() => setMobileOpen(true)} size="small">
                    <MenuRoundedIcon />
                  </IconButton>
                )}
                <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center", gap: 3 }}>
                  {PRIMARY_NAV.slice(0, 3).map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <Box
                        key={item.id}
                        component="button"
                        onClick={() => setActiveTab(item.id)}
                        sx={{
                          border: "none",
                          bgcolor: "transparent",
                          cursor: "pointer",
                          fontFamily: "inherit",
                          fontSize: "0.875rem",
                          fontWeight: active ? 600 : 500,
                          color: active ? m3.primary : m3.onSurfaceVariant,
                          pb: 0.5,
                          borderBottom: active ? `2px solid ${m3.primary}` : "2px solid transparent",
                          transition: "color 0.2s ease",
                          "&:hover": { color: m3.onSurface },
                        }}
                      >
                        {item.id === "overview"
                          ? "Benchmarks"
                          : item.id === "prompts"
                          ? "Prompts"
                          : "Datasets"}
                      </Box>
                    );
                  })}
                  <Box
                    component="button"
                    onClick={() => setActiveTab("settings")}
                    sx={{
                      border: "none",
                      bgcolor: "transparent",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: "0.875rem",
                      fontWeight: activeTab === "settings" ? 600 : 500,
                      color: activeTab === "settings" ? m3.primary : m3.onSurfaceVariant,
                      pb: 0.5,
                      borderBottom:
                        activeTab === "settings"
                          ? `2px solid ${m3.primary}`
                          : "2px solid transparent",
                      transition: "color 0.2s ease",
                      "&:hover": { color: m3.onSurface },
                    }}
                  >
                    Settings
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.75,
                    py: 0.75,
                    borderRadius: 9999,
                    bgcolor: m3.surfaceContainerLow,
                    border: `1px solid ${m3.outlineVariant}`,
                    color: m3.onSurfaceVariant,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: backendOnline ? m3.primaryContainer : m3.error,
                    }}
                  />
                  <Typography
                    sx={{
                      fontFamily: MONO_FONT,
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      color: m3.onSurface,
                    }}
                  >
                    {config?.model || "connecting..."}
                  </Typography>
                </Box>

                <Tooltip title={mode === "light" ? "Switch to dark mode" : "Switch to light mode"}>
                  <IconButton
                    onClick={() => setMode((prev) => (prev === "light" ? "dark" : "light"))}
                    sx={{
                      color: m3.onSurfaceVariant,
                      "&:hover": { bgcolor: m3.surfaceContainerLow },
                    }}
                  >
                    {mode === "light" ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
                  </IconButton>
                </Tooltip>

                <Button
                  variant="contained"
                  disabled={running}
                  onClick={handleRunEvaluation}
                  startIcon={
                    running ? <CircularProgress size={16} color="inherit" /> : <PlayArrowRoundedIcon />
                  }
                  sx={{
                    bgcolor: m3.primaryContainer,
                    color: m3.onPrimary,
                    py: 1,
                    px: 2.5,
                    fontWeight: 600,
                    "&:hover": {
                      bgcolor: mode === "dark" ? "#635bff" : m3.primary,
                    },
                  }}
                >
                  {running ? "Running..." : "Run Evaluation"}
                </Button>
              </Box>
            </Box>
          </Box>

          <Box
            component="main"
            sx={{
              flex: 1,
              width: "100%",
              maxWidth: 1280,
              mx: "auto",
              px: { xs: 2, sm: 4 },
              py: 4,
            }}
          >
            {renderContent()}
          </Box>
        </Box>
      </Box>

      <Dialog open={runToken !== null} onClose={() => setRunToken(null)} aria-labelledby="run-token-title">
        <Box component="form" onSubmit={submitEvaluation}>
          <DialogTitle id="run-token-title">Run Evaluation</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              fullWidth
              required
              margin="dense"
              label="Evaluation token"
              type="password"
              autoComplete="off"
              value={runToken ?? ""}
              onChange={(event) => setRunToken(event.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRunToken(null)}>Cancel</Button>
            <Button type="submit" disabled={!runToken?.trim()}>Run Evaluation</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 3 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
