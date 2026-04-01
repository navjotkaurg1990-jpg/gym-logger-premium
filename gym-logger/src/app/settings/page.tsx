"use client";

import { useAuth } from '@/components/providers/AuthContext';
import { useSettings } from '@/components/providers/SettingsContext';
import { LogOut } from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { settings, loading, setUnit, setTheme } = useSettings();

  if (loading || !settings) return null;

  return (
    <div className="space-y-8 pb-20 pt-6">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

      <div className="bg-color-bg-secondary rounded-3xl p-6 shadow-card card-depth space-y-6">
        <div>
          <h2 className="text-xs font-bold text-color-text-tertiary uppercase tracking-wider mb-3">Profile</h2>
          <div className="flex items-center justify-between">
            <span className="font-medium truncate mr-4">{user?.email}</span>
            <button 
              onClick={() => logout()}
              className="px-4 py-2 bg-color-danger/10 text-color-danger hover:bg-color-danger/20 rounded-xl font-bold active:scale-95 transition-all outline-none flex items-center space-x-2"
            >
              <LogOut size={16} />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        <div className="border-t border-color-border pt-6">
          <h2 className="text-xs font-bold text-color-text-tertiary uppercase tracking-wider mb-3">Weight Unit</h2>
          <div className="grid grid-cols-2 gap-3 bg-color-bg-tertiary p-1.5 rounded-2xl">
            {(['kg', 'lbs'] as const).map(u => (
              <button 
                key={u}
                onClick={() => setUnit(u)}
                className={`py-2.5 rounded-xl font-bold capitalize transition-all duration-300 ease-spring ${
                  settings.unit === u 
                  ? 'bg-color-bg-secondary text-color-accent shadow-card' 
                  : 'text-color-text-tertiary hover:text-color-text-primary'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-color-border pt-6">
          <h2 className="text-xs font-bold text-color-text-tertiary uppercase tracking-wider mb-3">Appearance</h2>
          <div className="grid grid-cols-3 gap-3 bg-color-bg-tertiary p-1.5 rounded-2xl">
            {(['system', 'light', 'dark'] as const).map(t => (
              <button 
                key={t}
                onClick={() => setTheme(t)}
                className={`py-2.5 rounded-xl font-bold capitalize transition-all duration-300 ease-spring ${
                  settings.theme === t 
                  ? 'bg-color-bg-secondary text-color-accent shadow-card' 
                  : 'text-color-text-tertiary hover:text-color-text-primary'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center text-color-text-tertiary text-xs font-bold pt-8">
        Gym Logger &middot; Built with Next.js & Firebase
      </div>
    </div>
  );
}
