import { createTheme } from "@mui/material/styles";

const lightTokens = {
  surface: "#f7f9fb",
  surfaceContainerLowest: "#ffffff",
  surfaceContainerLow: "#f2f4f6",
  surfaceContainer: "#eceef0",
  surfaceContainerHigh: "#e6e8ea",
  surfaceContainerHighest: "#e0e3e5",
  onSurface: "#191c1e",
  onSurfaceVariant: "#464555",
  outline: "#777587",
  outlineVariant: "rgba(199, 196, 216, 0.65)",
  primary: "#3525cd",
  primaryContainer: "#4f46e5",
  primaryFixed: "#e2dfff",
  primaryFixedDim: "#c3c0ff",
  onPrimary: "#ffffff",
  onPrimaryFixedVariant: "#3323cc",
  secondary: "#4e45d5",
  secondaryContainer: "#6860ef",
  secondaryFixed: "#e3dfff",
  onSecondaryFixedVariant: "#372abf",
  tertiary: "#7e3000",
  tertiaryContainer: "#a44100",
  tertiaryFixed: "#ffdbcc",
  tertiaryFixedDim: "#ffb695",
  onTertiaryFixedVariant: "#7b2f00",
  error: "#ba1a1a",
  errorContainer: "#ffdad6",
  onErrorContainer: "#93000a",
  successBg: "#e3f5ec",
  successText: "#0f5132",
  warningBg: "#fff3cd",
  warningText: "#7a4f01",
  diffHighlightBg: "rgba(186, 26, 26, 0.12)",
  rowHover: "rgba(226, 223, 255, 0.28)",
  rowSelected: "rgba(226, 223, 255, 0.45)",
  shadowAmbient: "0 8px 24px -4px rgba(15, 23, 42, 0.08)",
};

const darkTokens = {
  surface: "#111318",
  surfaceContainerLowest: "#191c22",
  surfaceContainerLow: "#15181e",
  surfaceContainer: "#1f232b",
  surfaceContainerHigh: "#262b35",
  surfaceContainerHighest: "#303642",
  onSurface: "#eff1f3",
  onSurfaceVariant: "#b8b9c9",
  outline: "#8e8fa3",
  outlineVariant: "rgba(199, 196, 216, 0.16)",
  primary: "#c3c0ff",
  primaryContainer: "#4f46e5",
  primaryFixed: "rgba(79, 70, 229, 0.28)",
  primaryFixedDim: "#8f88ff",
  onPrimary: "#ffffff",
  onPrimaryFixedVariant: "#e2dfff",
  secondary: "#a9a3ff",
  secondaryContainer: "#6860ef",
  secondaryFixed: "rgba(104, 96, 239, 0.24)",
  onSecondaryFixedVariant: "#d7d4ff",
  tertiary: "#ffb695",
  tertiaryContainer: "#a44100",
  tertiaryFixed: "rgba(164, 65, 0, 0.28)",
  tertiaryFixedDim: "#ffb695",
  onTertiaryFixedVariant: "#ffdbcc",
  error: "#ffb4ab",
  errorContainer: "rgba(186, 26, 26, 0.34)",
  onErrorContainer: "#ffdad6",
  successBg: "rgba(16, 185, 129, 0.2)",
  successText: "#6ee7b7",
  warningBg: "rgba(245, 158, 11, 0.2)",
  warningText: "#fcd34d",
  diffHighlightBg: "rgba(255, 180, 171, 0.2)",
  rowHover: "rgba(195, 192, 255, 0.08)",
  rowSelected: "rgba(195, 192, 255, 0.14)",
  shadowAmbient: "0 8px 24px -4px rgba(0, 0, 0, 0.45)",
};

export function buildM3Theme(mode) {
  const isDark = mode === "dark";
  const m3 = isDark ? darkTokens : lightTokens;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: m3.primaryContainer,
        light: m3.primaryFixedDim,
        dark: m3.primary,
        contrastText: m3.onPrimary,
      },
      secondary: {
        main: m3.secondaryContainer,
        light: m3.secondaryFixed,
        dark: m3.secondary,
        contrastText: m3.onPrimary,
      },
      error: {
        main: m3.error,
        contrastText: "#ffffff",
      },
      background: {
        default: m3.surface,
        paper: m3.surfaceContainerLowest,
      },
      text: {
        primary: m3.onSurface,
        secondary: m3.onSurfaceVariant,
      },
      divider: m3.outlineVariant,
    },
    m3,
    shape: {
      borderRadius: 16,
    },
    typography: {
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      h4: {
        fontSize: "1.5rem",
        fontWeight: 600,
        lineHeight: 1.33,
        letterSpacing: "-0.015em",
      },
      h5: {
        fontSize: "1.25rem",
        fontWeight: 600,
        lineHeight: 1.35,
        letterSpacing: "-0.01em",
      },
      h6: {
        fontSize: "1rem",
        fontWeight: 600,
        lineHeight: 1.5,
      },
      body1: {
        fontSize: "0.9375rem",
        lineHeight: 1.5,
      },
      body2: {
        fontSize: "0.875rem",
        lineHeight: 1.45,
      },
      caption: {
        fontSize: "0.75rem",
        lineHeight: 1.4,
      },
      button: {
        textTransform: "none",
        fontWeight: 500,
        letterSpacing: "0.01em",
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: m3.surface,
            color: m3.onSurface,
          },
        },
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundImage: "none",
            borderRadius: 16,
            border: `1px solid ${m3.outlineVariant}`,
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 9999,
            paddingLeft: 20,
            paddingRight: 20,
            fontSize: "0.875rem",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 9999,
            fontWeight: 500,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 24,
            boxShadow: m3.shadowAmbient,
          },
        },
      },
    },
  });
}

export const MONO_FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
