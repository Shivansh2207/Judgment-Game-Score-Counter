import type { ThemePreference } from '../models';
export { fonts } from './fonts';

// ─── Luxury Playing Cards Palette ───
// Deep purple/navy bases with rich gold accents
// Inspired by premium playing cards — elegant, immersive, dramatic

export const lightColors = {
  background: '#0F0B1A',
  surface: '#1A1530',
  elevated: '#241F3D',
  text: '#F5F0FF',
  secondary: '#9B8EC4',
  primary: '#A78BFA',
  primarySoft: '#2D2456',
  accent: '#D4A843',
  accentSoft: '#3A2E18',
  success: '#4ADE80',
  error: '#F87171',
  warning: '#FBBF24',
  border: '#2E2850',
  gold: '#D4A843',
  goldLight: '#E8C86A',
  goldDark: '#B8922E',
  cream: '#F5F0FF',
  crimson: '#C84040',
} as const;

export const darkColors = {
  background: '#080610',
  surface: '#120E22',
  elevated: '#1B1632',
  text: '#FAF5FF',
  secondary: '#A99BD0',
  primary: '#B8A0FF',
  primarySoft: '#26204A',
  accent: '#E0B84E',
  accentSoft: '#2E2412',
  success: '#5AE894',
  error: '#FF8888',
  warning: '#FCC93B',
  border: '#241F42',
  gold: '#E0B84E',
  goldLight: '#F0D070',
  goldDark: '#C49A2A',
  cream: '#FAF5FF',
  crimson: '#D84848',
} as const;

export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const letterSpacing = { tight: -0.5, normal: 0, wide: 1.5, ultraWide: 3 } as const;
export const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Royal Night' },
  { value: 'dark', label: 'Midnight Gold' },
  { value: 'system', label: 'Follow system' },
];
