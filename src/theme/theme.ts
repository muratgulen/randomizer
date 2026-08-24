export type ColorScheme = 'light' | 'dark';

export const palette = {
  purple: '#6C5CE7',
  purpleDark: '#8B7CF6',
  purpleSoft: '#EFEAFE',
  green: '#00B894',
  red: '#E74C3C',
  amber: '#F5A623',
  white: '#FFFFFF',
  black: '#0B0B0F',
  grey50: '#F7F7FA',
  grey100: '#EDEDF2',
  grey200: '#DEDEE6',
  grey400: '#9A9AA8',
  grey600: '#5C5C6B',
  grey800: '#2E2E38',
  grey900: '#17171C',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const typography = {
  fontFamily: undefined, // use platform default; swap in a custom font later if needed
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 36,
    display: 56,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  success: string;
  danger: string;
  overlay: string;
}

const lightColors: ThemeColors = {
  background: palette.grey50,
  surface: palette.white,
  surfaceAlt: palette.grey100,
  border: palette.grey200,
  text: palette.grey900,
  textMuted: palette.grey600,
  primary: palette.purple,
  primaryText: palette.white,
  success: palette.green,
  danger: palette.red,
  overlay: 'rgba(11,11,15,0.4)',
};

const darkColors: ThemeColors = {
  background: palette.black,
  surface: palette.grey900,
  surfaceAlt: palette.grey800,
  border: palette.grey800,
  text: palette.grey50,
  textMuted: palette.grey400,
  primary: palette.purpleDark,
  primaryText: palette.black,
  success: palette.green,
  danger: palette.red,
  overlay: 'rgba(0,0,0,0.6)',
};

export const themes: Record<ColorScheme, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export function createTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: themes[scheme],
    spacing,
    radius,
    typography,
  };
}
