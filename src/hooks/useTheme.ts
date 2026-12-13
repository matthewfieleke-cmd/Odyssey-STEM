import { useEffect } from 'react';

export type ThemeMode = 'light';

/**
 * Odyssey uses the warm parchment light theme derived from the Arctic tern mascot.
 * Ensures any previously stored dark class is cleanly removed on mount.
 */
export function useTheme() {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  return {
    theme: 'light' as ThemeMode,
    setTheme: () => {},
    toggleTheme: () => {},
  };
}
