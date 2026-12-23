import { createTheme } from '@mui/material/styles';

/**
 * The same NeoBank design decisions as the Tailwind app (teal accent, slate
 * neutrals, 14 px card radius), expressed as an MUI theme. MUI's tokens are
 * the theme object; `cssVariables: true` also emits them as CSS variables
 * (--mui-palette-primary-main…), so light/dark switches without re-rendering
 * every styled component, like NeoBank's .dark class.
 */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#0f766e', contrastText: '#ffffff' }, // teal-700
        success: { main: '#047857' },
        error: { main: '#be123c' },
        background: { default: '#f1f5f9', paper: '#ffffff' },
        text: { primary: '#0f172a', secondary: '#475569' },
      },
    },
    dark: {
      palette: {
        primary: { main: '#2dd4bf', contrastText: '#020617' }, // teal-400
        success: { main: '#34d399' },
        error: { main: '#fb7185' },
        background: { default: '#020617', paper: '#0f172a' },
        text: { primary: '#f1f5f9', secondary: '#94a3b8' },
      },
    },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "'Inter', 'Noto Sans Devanagari', system-ui, sans-serif",
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});
