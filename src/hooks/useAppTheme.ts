import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from '../theme';
import { useThemeStore } from '../stores/themeStore';

export function useAppTheme() {
  const system = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const dark = preference === 'dark' || (preference === 'system' && system === 'dark');
  return { dark, colors: dark ? darkColors : lightColors, preference };
}
