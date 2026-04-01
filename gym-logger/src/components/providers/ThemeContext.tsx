"use client";

import { useEffect, useState } from 'react';
import { useSettings } from './SettingsContext';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings, loading } = useSettings();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || loading || !settings) return;

    const root = window.document.documentElement;
    const isDark = 
      settings.theme === 'dark' || 
      (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (settings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        if (e.matches) root.classList.add('dark');
        else root.classList.remove('dark');
      };
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [settings, loading, mounted]);

  // Avoid flash if not mounted by checking localStorage maybe, but for this prompt, we rely on context
  if (!mounted) {
    return <div className="min-h-screen bg-bg-primary" style={{ visibility: 'hidden' }}>{children}</div>;
  }

  return <>{children}</>;
}
