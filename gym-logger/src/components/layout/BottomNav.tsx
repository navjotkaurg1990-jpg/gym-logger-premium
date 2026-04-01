"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, ClipboardList, Dumbbell, BarChart2, Settings } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: 'Workout', path: '/', icon: Activity },
    { name: 'Templates', path: '/templates', icon: ClipboardList },
    { name: 'Movements', path: '/movements', icon: Dumbbell },
    { name: 'History', path: '/history', icon: BarChart2 },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-color-glass-bg backdrop-blur-xl border-t border-color-glass-border pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto px-2 h-16 flex items-center justify-between">
          {tabs.map((tab) => {
            const isActive = pathname === tab.path;
            const Icon = tab.icon;

            return (
              <Link 
                key={tab.path} 
                href={tab.path}
                className={`flex-1 flex flex-col items-center justify-center h-full space-y-1 active:scale-90 touch-manipulation transition-all duration-150 ${
                  isActive 
                  ? 'text-color-accent drop-shadow-[0_0_8px_rgba(59,130,246,0.5)] scale-105' 
                  : 'text-color-text-tertiary hover:text-color-accent/70'
                }`}
              >
                <div className="relative">
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider leading-none">
                  {tab.name}
                </span>
                {/* Active indicator dot */}
                <div className={`w-1.5 h-1.5 rounded-full bg-color-accent absolute bottom-1 transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
