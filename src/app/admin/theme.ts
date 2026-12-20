import { createTheme, type PaletteOptions, type TypographyStyle } from '@mui/material/styles';
import type {} from '@mui/material/themeCssVarsAugmentation';
import { AdminSelectIcon } from './components/select-icon';

declare module '@mui/material/styles' {
  interface TypeText {
    placeholder?: string;
  }

  interface Palette {
    surface?: { selected: string };
    border?: { default: string; strong: string; interactive: string };
    control?: { off: string };
  }

  interface PaletteOptions {
    surface?: Palette['surface'];
    border?: Palette['border'];
    control?: Palette['control'];
  }

  interface TypographyVariants {
    pageTitle?: TypographyStyle;
    stat?: TypographyStyle;
    sectionTitle?: TypographyStyle;
    itemTitle?: TypographyStyle;
    body?: TypographyStyle;
    bodyStrong?: TypographyStyle;
    label?: TypographyStyle;
    labelStrong?: TypographyStyle;
  }

  interface TypographyVariantsOptions {
    pageTitle?: TypographyStyle;
    stat?: TypographyStyle;
    sectionTitle?: TypographyStyle;
    itemTitle?: TypographyStyle;
    body?: TypographyStyle;
    bodyStrong?: TypographyStyle;
    label?: TypographyStyle;
    labelStrong?: TypographyStyle;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    pageTitle: true;
    stat: true;
    sectionTitle: true;
    itemTitle: true;
    body: true;
    bodyStrong: true;
    label: true;
    labelStrong: true;
  }
}

const white = '#ffffff';
const neutral900 = '#171717';
const neutral500 = '#737373';

const lightPalette = {
  background: { default: '#fafafa', paper: white },
  surface: { selected: '#f0f0f0' },
  text: {
    primary: neutral900,
    secondary: '#525252',
    placeholder: neutral500,
  },
  primary: { main: neutral900, contrastText: white },
  error: { main: '#dc2626', contrastText: white },
  border: { default: '#e5e7eb', strong: '#d4d4d4', interactive: neutral900 },
  action: { disabledBackground: '#e5e5e5', disabled: neutral500 },
  control: { off: '#a3a3a3' },
  divider: '#e5e7eb',
} satisfies PaletteOptions;

const darkPalette = {
  background: { default: '#171717', paper: '#262626' },
  surface: { selected: '#333333' },
  text: { primary: '#fafafa', secondary: '#d4d4d4', placeholder: '#a3a3a3' },
  primary: { main: '#e5e5e5', contrastText: neutral900 },
  error: { main: '#f87171', contrastText: neutral900 },
  border: { default: '#404040', strong: '#525252', interactive: '#e5e5e5' },
  action: { disabledBackground: '#404040', disabled: '#a3a3a3' },
  control: { off: '#737373' },
  divider: '#404040',
} satisfies PaletteOptions;

const controlRadius = 4;
const inputPadding = '10.5px 12px';
const fontFamily = '"Inter Variable", system-ui, sans-serif';

function textStyle(fontSize: string, fontWeight: number, lineHeight: number, letterSpacing = '0em') {
  return { fontFamily, fontSize, fontWeight, lineHeight, letterSpacing };
}

const typography = {
  pageTitle: textStyle('2.5rem', 600, 1.2, '-0.02em'),
  stat: textStyle('2.5rem', 500, 1.2, '-0.02em'),
  sectionTitle: textStyle('1.5rem', 500, 1.25, '-0.01em'),
  itemTitle: textStyle('1.25rem', 500, 1.25),
  body: textStyle('1rem', 400, 1.5),
  bodyStrong: textStyle('1rem', 500, 1.5),
  label: textStyle('0.875rem', 400, 1.25),
  labelStrong: textStyle('0.875rem', 500, 1.25),
};

const adminTheme = createTheme({
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  cssVariables: {
    cssVarPrefix: 'dzip-admin',
    colorSchemeSelector: 'class',
    disableCssColorScheme: true,
  },
  shape: { borderRadius: controlRadius },
  typography: {
    fontFamily,
    ...typography,
    body1: typography.body,
    button: { ...typography.body, textTransform: 'none' },
  },
});

const { palette } = adminTheme.vars!;

adminTheme.components = {
  MuiTypography: {
    defaultProps: {
      variantMapping: {
        pageTitle: 'h1',
        sectionTitle: 'h2',
        itemTitle: 'h3',
        stat: 'p',
        body: 'p',
      },
    },
  },
  MuiButton: {
    defaultProps: { variant: 'contained', disableElevation: true },
    styleOverrides: {
      root: {
        minHeight: 40,
        minWidth: 0,
        borderRadius: controlRadius,
        gap: 8,
        '&.Mui-focusVisible': {
          outline: '2px solid',
          outlineColor: palette.border?.interactive,
          outlineOffset: 2,
        },
      },
      contained: {
        padding: '8px 16px',
        '&.Mui-disabled': {
          backgroundColor: palette.action.disabledBackground,
          color: palette.action.disabled,
        },
      },
      outlined: {
        padding: '7px 15px',
        variants: [{
          props: { color: 'primary' },
          style: {
            backgroundColor: palette.background.paper,
            borderColor: palette.border?.interactive,
            color: palette.text.primary,
            '&:hover': { backgroundColor: palette.surface?.selected },
            '&.Mui-disabled': {
              backgroundColor: palette.action.disabledBackground,
              borderColor: 'transparent',
              color: palette.action.disabled,
            },
          },
        }],
      },
      startIcon: { margin: 0, '& > :nth-of-type(1)': { fontSize: 20 } },
      endIcon: { margin: 0, '& > :nth-of-type(1)': { fontSize: 20 } },
    },
  },
  MuiTextField: {
    defaultProps: {
      variant: 'outlined',
      fullWidth: true,
      slotProps: {
        inputLabel: { shrink: true },
        input: { notched: false },
      },
    },
    styleOverrides: {
      root: {
        '& > .MuiInputLabel-outlined': {
          ...typography.label,
          position: 'static',
          transform: 'none',
          maxWidth: '100%',
          marginBottom: 8,
          color: palette.text.secondary,
          '&.Mui-error, & .MuiFormLabel-asterisk': { color: palette.error.main },
          '&.Mui-disabled': { color: palette.action.disabled },
        },
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        minHeight: 45,
        backgroundColor: palette.background.paper,
        color: palette.text.primary,
        lineHeight: 1.5,
        letterSpacing: 0,
        '&.MuiInputBase-multiline': {
          minHeight: 96,
          padding: 12,
          alignItems: 'flex-start',
          '& .MuiOutlinedInput-input': { padding: 0 },
        },
        '&.MuiInputBase-adornedStart:not(.MuiInputBase-multiline) .MuiOutlinedInput-input': { paddingLeft: 0 },
        '&.MuiInputBase-adornedEnd:not(.MuiInputBase-multiline) .MuiOutlinedInput-input': { paddingRight: 0 },
        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: palette.border?.strong },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: palette.border?.interactive },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: palette.error.main },
        '&.Mui-disabled': {
          backgroundColor: palette.background.default,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: palette.border?.default },
        },
      },
      notchedOutline: { borderColor: palette.border?.default },
      input: {
        padding: inputPadding,
        '&:not(textarea)': { height: '1.5em' },
        '&::placeholder': { color: palette.text.placeholder, opacity: 1 },
        '&.Mui-disabled': { WebkitTextFillColor: palette.action.disabled },
      },
    },
  },
  MuiSelect: {
    defaultProps: { variant: 'outlined', IconComponent: AdminSelectIcon },
    styleOverrides: {
      icon: { right: 12 },
      select: {
        '&.MuiSelect-outlined': { padding: '10.5px 36px 10.5px 12px' },
        '&:has(+ input[value=""])': { color: palette.text.secondary },
      },
    },
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        ...typography.label,
        margin: '8px 0 0',
        color: palette.text.placeholder,
        '&.Mui-error': { color: palette.error.main },
        '&.Mui-disabled': { color: palette.action.disabled },
      },
    },
  },
};

export default adminTheme;
