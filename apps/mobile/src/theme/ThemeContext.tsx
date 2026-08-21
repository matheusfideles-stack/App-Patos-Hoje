import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, type ThemeColors } from './colors';

export type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
  fontScale: number;
  setFontScale: (scale: number) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = '@patoshoje/theme';
const FONT_KEY = '@patoshoje/fontScale';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [fontScale, setFontScaleState] = useState(1);

  useEffect(() => {
    AsyncStorage.multiGet([THEME_KEY, FONT_KEY]).then(([theme, font]) => {
      if (theme[1] === 'light' || theme[1] === 'dark' || theme[1] === 'system') {
        setPreferenceState(theme[1]);
      }
      const parsed = font[1] ? Number(font[1]) : NaN;
      if (!Number.isNaN(parsed) && parsed >= 0.8 && parsed <= 1.6) setFontScaleState(parsed);
    });
  }, []);

  const setPreference = (pref: ThemePreference) => {
    setPreferenceState(pref);
    AsyncStorage.setItem(THEME_KEY, pref).catch(() => undefined);
  };

  const setFontScale = (scale: number) => {
    const clamped = Math.min(1.6, Math.max(0.8, scale));
    setFontScaleState(clamped);
    AsyncStorage.setItem(FONT_KEY, String(clamped)).catch(() => undefined);
  };

  const isDark = preference === 'system' ? systemScheme === 'dark' : preference === 'dark';

  const value = useMemo(
    () => ({
      colors: isDark ? darkColors : lightColors,
      isDark,
      preference,
      setPreference,
      fontScale,
      setFontScale,
    }),
    [isDark, preference, fontScale]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return ctx;
}
