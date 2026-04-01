"use client";

import { WorkoutEntry } from '@/lib/firestore';
import { Trash2, Copy, Edit2, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface WorkoutListProps {
  entries: WorkoutEntry[];
  unit: 'kg' | 'lbs';
  onDeleteSet: (id: string) => void;
  onDuplicateSet: (entry: WorkoutEntry) => void;
  onEditSet: (id: string, updates: Partial<WorkoutEntry>) => void;
  onDeleteMovement: (movementName: string) => void;
}

export function WorkoutList({ entries, unit, onDeleteSet, onDuplicateSet, onEditSet, onDeleteMovement }: WorkoutListProps) {
  // Group entries by movement name
  const grouped: Record<string, WorkoutEntry[]> = {};
  entries.forEach(e => {
    if (!grouped[e.movementName]) grouped[e.movementName] = [];
    grouped[e.movementName].push(e);
  });

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (movementName: string) => {
    setCollapsedGroups(prev => ({...prev, [movementName]: !prev[movementName]}));
  };

  return (
    <div className="space-y-6">
      {Object.keys(grouped).map(movementName => {
        const groupEntries = grouped[movementName];
        const isCollapsed = collapsedGroups[movementName];

        return (
          <div key={movementName} className="bg-color-bg-secondary rounded-2xl shadow-card p-4 space-y-3 card-depth animate-stagger-in">
            <div className="flexitems-center justify-between flex pb-2 border-b border-color-border">
              <button 
                onClick={() => toggleGroup(movementName)}
                className="flex items-center space-x-2 flex-1 text-left active:opacity-70"
              >
                {isCollapsed ? <ChevronRight size={20} className="text-color-text-tertiary" /> : <ChevronDown size={20} className="text-color-text-tertiary" />}
                <h3 className="font-bold text-lg text-color-accent">{movementName}</h3>
                <span className="bg-color-bg-tertiary text-color-text-secondary text-xs px-2 py-1 rounded-full font-medium">
                  {groupEntries.length} set{groupEntries.length !== 1 ? 's' : ''}
                </span>
              </button>
              <button 
                onClick={() => onDeleteMovement(movementName)}
                className="p-2 text-color-text-tertiary hover:text-color-danger active:text-color-danger-active rounded-full transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {!isCollapsed && (
              <div className="space-y-2">
                {groupEntries.map((entry, index) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-color-bg-tertiary rounded-xl">
                    <div className="flex items-center space-x-4">
                      <span className="text-color-text-tertiary font-medium w-4 text-center">{index + 1}</span>
                      <div className="font-semibold text-lg">
                        {entry.weight}
                        <span className="text-sm text-color-text-secondary font-normal ml-0.5 mr-1">{unit}</span>
                        <span className="text-color-text-tertiary font-normal mx-1">×</span>
                        {entry.reps}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={() => onDuplicateSet(entry)}
                        className="p-2.5 text-color-text-secondary hover:text-color-accent active:bg-color-bg-secondary rounded-lg transition-colors"
                      >
                        <Copy size={18} />
                      </button>
                      <button 
                        onClick={() => onDeleteSet(entry.id)}
                        className="p-2.5 text-color-text-secondary hover:text-color-danger active:bg-color-bg-secondary rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
