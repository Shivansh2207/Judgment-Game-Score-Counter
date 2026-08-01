import type { ThemePreference } from '../models';
export { fonts } from './fonts';

export const lightColors = { background: '#F7F7FC', surface: '#FFFFFF', elevated: '#FCFCFF', text: '#17162B', secondary: '#706F83', primary: '#7657FF', primarySoft: '#EEEAFE', accent: '#12B8A6', success: '#138B66', error: '#D84763', warning: '#C87818', border: '#E6E4F0' } as const;
export const darkColors = { background: '#090A19', surface: '#131428', elevated: '#1B1C35', text: '#F8F7FF', secondary: '#ADABC2', primary: '#9A84FF', primarySoft: '#29254B', accent: '#48D7C3', success: '#54D39A', error: '#FF7085', warning: '#F4B765', border: '#292B45' } as const;
export type ThemeColors = { [K in keyof typeof lightColors]: string };
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 } as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const themeOptions: { value: ThemePreference; label: string }[] = [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Follow system' }];
