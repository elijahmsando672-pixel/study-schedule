import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppTheme, type ThemeColors } from '@/constants/theme';

export function useAppTheme(): ThemeColors {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? AppTheme.dark : AppTheme.light;
}
