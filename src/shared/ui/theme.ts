import { useColorScheme } from 'react-native';

export interface AppThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceInfoSoft: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primaryDeep: string;
  sky: string;
  onPrimary: string;
  outlineBorder: string;
  info: string;
  infoSurface: string;
  teal: string;
  tealSurface: string;
  danger: string;
  dangerSurface: string;
  dangerBorder: string;
  warning: string;
  warningSurface: string;
  success: string;
  successSurface: string;
  border: string;
  divider: string;
}

/** Amena-mobile v1 light palette extracted from Paper design tokens. */
export const LIGHT_COLORS: AppThemeColors = {
  background: '#F8F9FF',
  surface: '#FFFFFF',
  surfaceElevated: '#F2F4F9',
  surfaceInfoSoft: '#F4FAFF',
  text: '#0B1C30',
  textMuted: '#5B6B7E',
  primary: '#0E7CC0',
  primaryDark: '#0A6399',
  primaryDeep: '#075E8F',
  sky: '#0EA5E9',
  onPrimary: '#FFFFFF',
  outlineBorder: '#BCD9EE',
  info: '#075E8F',
  infoSurface: '#E3F2FC',
  teal: '#006B5F',
  tealSurface: '#D9F6F0',
  danger: '#BA1A1A',
  dangerSurface: '#FDE5E3',
  dangerBorder: '#F0C4C0',
  warning: '#8A5800',
  warningSurface: '#FDF0D3',
  success: '#006E2F',
  successSurface: '#E0F2E9',
  border: '#DBE3EE',
  divider: '#EEF1F6',
};

export const DARK_COLORS: AppThemeColors = {
  background: '#07111E',
  surface: '#0E1B2B',
  surfaceElevated: '#15253A',
  surfaceInfoSoft: '#10263D',
  text: '#F8F9FF',
  textMuted: '#9BB0C7',
  primary: '#38BDF8',
  primaryDark: '#0EA5E9',
  primaryDeep: '#7DD3FC',
  sky: '#0EA5E9',
  onPrimary: '#07111E',
  outlineBorder: '#1E4D75',
  info: '#7DD3FC',
  infoSurface: '#0E2A44',
  teal: '#5EEAD4',
  tealSurface: '#0B2E29',
  danger: '#FCA5A5',
  dangerSurface: '#450A0A',
  dangerBorder: '#7F1D1D',
  warning: '#FCD34D',
  warningSurface: '#422006',
  success: '#6EE7B7',
  successSurface: '#052E16',
  border: '#1F334D',
  divider: '#182A40',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
} as const;

export const RADII = {
  iconBox: 12,
  input: 14,
  button: 16,
  card: 18,
  hero: 20,
  pill: 999,
} as const;

export const MIN_TOUCH_TARGET = 48;

export function useAppTheme(): { colors: AppThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  return {
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
    isDark,
  };
}
