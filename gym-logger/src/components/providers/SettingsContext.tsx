"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { Settings, getSettings, updateSettings } from '@/lib/firestore';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  settings: Settings | null;
  loading: boolean;
  setUnit: (unit: 'kg' | 'lbs') => Promise<void>;
  setTheme: (theme: 'system' | 'light' | 'dark') => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: null,
  loading: true,
  setUnit: async () => {},
  setTheme: async () => {}
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettingsState] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setLoading(true);
      getSettings(user.uid)
        .then(data => {
          setSettingsState(data);
          setLoading(false);
        })
        .catch(err => {
          console.error("Failed to load settings", err);
          setLoading(false);
        });
    } else {
      setSettingsState(null);
      setLoading(false);
    }
  }, [user]);

  const setUnit = async (unit: 'kg' | 'lbs') => {
    if (!user || !settings) return;
    const newSettings = { ...settings, unit };
    setSettingsState(newSettings);
    await updateSettings(user.uid, { unit });
  };

  const setTheme = async (theme: 'system' | 'light' | 'dark') => {
    if (!user || !settings) return;
    const newSettings = { ...settings, theme };
    setSettingsState(newSettings);
    await updateSettings(user.uid, { theme });
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, setUnit, setTheme }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
