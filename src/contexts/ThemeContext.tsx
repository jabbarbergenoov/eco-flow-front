import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark' | 'system';
const PREFS_KEY = 'verdant.prefs.v1';

function getRaw(): Theme {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return 'system';
    return (JSON.parse(raw) as { theme?: Theme }).theme ?? 'system';
  } catch {
    return 'system';
  }
}

function applyTheme(theme: Theme) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
}

type ThemeCtx = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  resolvedDark: boolean;
};

const Ctx = createContext<ThemeCtx>({ theme: 'system', setTheme: () => {}, resolvedDark: false });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getRaw);
  const [resolvedDark, setResolvedDark] = useState(false);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    // persist inside the same prefs object
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      const prefs = raw ? JSON.parse(raw) : {};
      localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, theme: t }));
    } catch {}
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      applyTheme(theme);
      const prefersDark = mq.matches;
      setResolvedDark(theme === 'dark' || (theme === 'system' && prefersDark));
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [theme]);

  // Also re-read prefs when storage changes (e.g. settings page writes)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PREFS_KEY) setThemeState(getRaw());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <Ctx.Provider value={{ theme, setTheme, resolvedDark }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);
