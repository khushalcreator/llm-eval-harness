import React, { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";

import { MONO_FONT } from "../theme.js";

const CATEGORIES = ["billing", "technical", "account", "feature_request"];
const URGENCIES = ["low", "medium", "high"];

export default function DatasetsView({ dataset, onAddCase, onDeleteCase, onError }) {
  const theme = useTheme();
  const m3 = theme.m3;
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    id: "",
    input_text: "",
    category: "technical",
    urgency: "medium",
    summary: "",
  });

  const resetForm = () => {
    setForm({
      id: "",
      input_text: "",
      category: "technical",
      urgency: "medium",
      summary: "",
    });
  };

  const handleOpenDialog = () => {
    const nextNum = String((dataset?.length || 0) + 1).padStart(2, "0");
    setForm((prev) => ({ ...prev, id: `case_${nextNum}` }));
    setOpen(true);
  };

  const handleCreate = async () => {
    if (!form.id.trim() || !form.input_text.trim() || !form.summary.trim()) {
      onError("Please fill out Case ID, Email Body, and Expected Summary.");
      return;
    }
    setSubmitting(true);
    try {
      await onAddCase({
        id: form.id.trim(),
        input_text: form.input_text.trim(),
        expected: {
          category: form.category,
          urgency: form.urgency,
          summary: form.summary.trim(),
        },
      });
      setOpen(false);
      resetForm();
    } catch (err) {
      onError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (caseId) => {
    try {
      await onDeleteCase(caseId);
    } catch (err) {
      onError(err.message);
    }
  };

  const getUrgencyStyle = (urgency) => {
    if (urgency === "high") {
      return { bgcolor: m3.errorContainer, color: m3.onErrorContainer };
    }
    if (urgency === "medium") {
      return { bgcolor: m3.warningBg, color: m3.warningText };
    }
    return { bgcolor: m3.successBg, color: m3.successText };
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
            Evaluation Dataset
          </Typography>
          <Typography variant="body2" sx={{ color: m3.onSurfaceVariant, mt: 0.5 }}>
            {dataset?.length || 0} labeled customer support emails from{" "}
            <Box component="span" sx={{ fontFamily: MONO_FONT }}>
              dataset.jsonl
            </Box>
          </Typography>
        </Box>
        <Button
          startIcon={<AddRoundedIcon />}
          onClick={handleOpenDialog}
          sx={{
            bgcolor: m3.primaryFixed,
            color: m3.onPrimaryFixedVariant,
            fontWeight: 600,
            "&:hover": { bgcolor: m3.primaryFixedDim },
          }}
        >
          Add Test Case
        </Button>
      </Box>

      <Paper sx={{ bgcolor: m3.surfaceContainerLowest, overflow: "hidden" }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: m3.surfaceContainerLow }}>
                <TableCell sx={{ py: 1.75, px: 3, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Case ID
                </TableCell>
                <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Input Email
                </TableCell>
                <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Category
                </TableCell>
                <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Urgency
                </TableCell>
                <TableCell sx={{ py: 1.75, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Expected Summary
                </TableCell>
                <TableCell align="right" sx={{ py: 1.75, px: 3, fontWeight: 600, color: m3.onSurfaceVariant }}>
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!dataset || dataset.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ py: 6, textAlign: "center" }}>
                    <Typography variant="body2" sx={{ color: m3.onSurfaceVariant }}>
                      No test cases found in dataset.jsonl. Add a test case to begin benchmarking.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                dataset.map((item) => (
                  <TableRow
                    key={item.id}
                    hover
                    sx={{ "&:hover": { bgcolor: m3.rowHover } }}
                  >
                    <TableCell
                      sx={{
                        py: 1.75,
                        px: 3,
                        fontFamily: MONO_FONT,
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.id}
                    </TableCell>
                    <TableCell sx={{ py: 1.75, maxWidth: 300, color: m3.onSurface }}>
                      <Typography variant="body2" sx={{ fontSize: "0.8125rem" }}>
                        {item.input_text}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.75 }}>
                      <Chip
                        size="small"
                        label={item.expected?.category}
                        sx={{
                          bgcolor: m3.primaryFixed,
                          color: m3.onPrimaryFixedVariant,
                          fontFamily: MONO_FONT,
                          fontSize: "0.7rem",
                          height: 22,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.75 }}>
                      <Chip
                        size="small"
                        label={item.expected?.urgency}
                        sx={{
                          ...getUrgencyStyle(item.expected?.urgency),
                          fontFamily: MONO_FONT,
                          fontSize: "0.7rem",
                          height: 22,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 1.75, maxWidth: 260, color: m3.onSurfaceVariant }}>
                      <Typography variant="body2" sx={{ fontSize: "0.8125rem" }}>
                        {item.expected?.summary}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 1.75, px: 3 }}>
                      <Tooltip title="Delete test case">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(item.id)}
                          sx={{
                            color: m3.onSurfaceVariant,
                            "&:hover": { color: m3.error, bgcolor: m3.errorContainer },
                          }}
                        >
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Add Evaluation Test Case</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.25, pt: "12px !important" }}>
          <TextField
            label="Case ID"
            value={form.id}
            onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
            InputProps={{ sx: { fontFamily: MONO_FONT, borderRadius: "10px" } }}
            fullWidth
          />
          <TextField
            label="Customer Email Body"
            multiline
            minRows={3}
            value={form.input_text}
            onChange={(e) => setForm((p) => ({ ...p, input_text: e.target.value }))}
            InputProps={{ sx: { borderRadius: "10px" } }}
            fullWidth
          />
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Expected Category</InputLabel>
              <Select
                label="Expected Category"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                sx={{ borderRadius: "10px" }}
              >
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Expected Urgency</InputLabel>
              <Select
                label="Expected Urgency"
                value={form.urgency}
                onChange={(e) => setForm((p) => ({ ...p, urgency: e.target.value }))}
                sx={{ borderRadius: "10px" }}
              >
                {URGENCIES.map((urg) => (
                  <MenuItem key={urg} value={urg}>
                    {urg}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          <TextField
            label="Expected Summary (1 sentence)"
            value={form.summary}
            onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
            InputProps={{ sx: { borderRadius: "10px" } }}
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: m3.onSurfaceVariant }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={submitting}
            onClick={handleCreate}
            sx={{ bgcolor: m3.primaryContainer, color: m3.onPrimary, fontWeight: 600 }}
          >
            {submitting ? "Adding..." : "Add Test Case"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
