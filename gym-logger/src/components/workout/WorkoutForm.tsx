"use client";

import { useState, useEffect, useRef } from 'react';
import { Movement, WorkoutEntry } from '@/lib/firestore';
import { useAuth } from '@/components/providers/AuthContext';
import { getMovements } from '@/lib/firestore';
import { Plus, Repeat, ChevronDown, ChevronUp } from 'lucide-react';

interface WorkoutFormProps {
  onLogSet: (entry: Omit<WorkoutEntry, 'id' | 'createdAt'>) => void;
  lastEntry?: WorkoutEntry | null;
  unit: 'kg' | 'lbs';
}

export function WorkoutForm({ onLogSet, lastEntry, unit }: WorkoutFormProps) {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [movementSearch, setMovementSearch] = useState('');
  const [reps, setReps] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const movementRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      getMovements(user.uid).then(setMovements);
    }
  }, [user]);

  // Pre-fill if last set exists
  useEffect(() => {
    if (lastEntry) {
      setMovementSearch(lastEntry.movementName);
      setReps(lastEntry.reps.toString());
      setWeight(lastEntry.weight.toString());
    }
  }, [lastEntry]);

  const filteredMovements = movements
    .filter(m => m.name.toLowerCase().includes(movementSearch.toLowerCase()))
    .slice(0, 8);

  const handleLog = () => {
    if (!movementSearch || !reps || !weight) return;
    onLogSet({
      movementName: movementSearch,
      reps: parseInt(reps),
      weight: parseFloat(weight),
      unit,
      notes: notes || undefined
    });
    // keep movement, clear others or keep depending on preference
    // "After logging, re-focus the movement input for fast consecutive logging"
    movementRef.current?.focus();
  };

  const handleRepeatLast = () => {
    if (lastEntry) {
      onLogSet({
        movementName: lastEntry.movementName,
        reps: lastEntry.reps,
        weight: lastEntry.weight,
        unit: lastEntry.unit,
        notes: lastEntry.notes
      });
    }
  };

  return (
    <div className="bg-color-bg-secondary p-4 rounded-2xl shadow-card card-depth space-y-4">
      <div className="relative">
        <label className="text-xs font-bold text-color-text-secondary uppercase select-none">Movement</label>
        <input 
          ref={movementRef}
          type="text" 
          value={movementSearch}
          onChange={e => setMovementSearch(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          className="w-full mt-1 bg-color-bg-tertiary rounded-xl px-4 py-3.5 text-lg outline-none focus:ring-2 focus:ring-color-accent transition-all"
          placeholder="e.g. Bench Press"
        />
        {isFocused && filteredMovements.length > 0 && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-color-bg-secondary border border-color-border rounded-xl shadow-card-lg max-h-48 overflow-y-auto z-20">
            {filteredMovements.map(m => (
              <div 
                key={m.id} 
                className="px-4 py-3 border-b border-color-border last:border-0 active:bg-color-bg-tertiary px-4 py-3"
                onClick={() => {
                  setMovementSearch(m.name);
                  setIsFocused(false);
                }}
              >
                <div className="font-medium text-color-text-primary">{m.name}</div>
                <div className="text-xs text-color-text-tertiary">{m.category}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex space-x-4">
        <div className="flex-1">
          <label className="text-xs font-bold text-color-text-secondary uppercase select-none">Weight ({unit})</label>
          <input 
            type="number" 
            pattern="[0-9]*"
            value={weight}
            onChange={e => setWeight(e.target.value)}
            className="w-full mt-1 bg-color-bg-tertiary rounded-xl px-4 py-3.5 text-lg outline-none focus:ring-2 focus:ring-color-accent transition-all text-center"
            placeholder="0"
          />
        </div>
        <div className="flex-1">
          <label className="text-xs font-bold text-color-text-secondary uppercase select-none">Reps</label>
          <input 
            type="number" 
            pattern="[0-9]*"
            value={reps}
            onChange={e => setReps(e.target.value)}
            className="w-full mt-1 bg-color-bg-tertiary rounded-xl px-4 py-3.5 text-lg outline-none focus:ring-2 focus:ring-color-accent transition-all text-center"
            placeholder="0"
          />
        </div>
      </div>

      <div className="flex flex-col space-y-3 pt-2">
        <button 
          onClick={handleLog}
          className="w-full py-4 bg-color-accent text-color-text-on-accent rounded-xl font-bold text-lg shadow-btn active:shadow-btn-pressed hover:shadow-btn-hover hover:bg-color-accent-hover active:bg-color-accent-active flex items-center justify-center space-x-2"
        >
          <Plus size={24} />
          <span>Log Set</span>
        </button>

        {lastEntry && (
          <button 
            onClick={handleRepeatLast}
            className="w-full py-3.5 bg-color-bg-tertiary text-color-text-primary rounded-xl font-medium active:scale-95 flex items-center justify-center space-x-2 transition-transform"
          >
            <Repeat size={20} />
            <span>Repeat Last: {lastEntry.reps} × {lastEntry.weight}{unit}</span>
          </button>
        )}
      </div>

      <button 
        onClick={() => setShowNotes(!showNotes)}
        className="text-xs font-bold text-color-text-tertiary uppercase w-full flex items-center justify-center space-x-1 py-2 active:text-color-text-primary"
      >
        <span>{showNotes ? 'Hide Notes' : 'Add Notes'}</span>
        {showNotes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {showNotes && (
        <textarea 
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="w-full bg-color-bg-tertiary rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-color-accent transition-all resize-none h-20"
          placeholder="Any notes for this set?"
        />
      )}
    </div>
  );
}
