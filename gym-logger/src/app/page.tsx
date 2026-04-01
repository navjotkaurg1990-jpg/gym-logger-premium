"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthContext';
import { getWorkoutByDate, createWorkout, addEntryToWorkout, updateWorkoutEntries, completeWorkout, Workout, WorkoutEntry } from '@/lib/firestore';
import { useSettings } from '@/components/providers/SettingsContext';
import { WorkoutForm } from '@/components/workout/WorkoutForm';
import { WorkoutList } from '@/components/workout/WorkoutList';
import { SkeletonList } from '@/components/ui/Skeleton';

// Simple UUID alternative without adding a dependency if we don't want to
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

export default function Home() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [finishConfirm, setFinishConfirm] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getWorkoutByDate(user.uid, todayStr).then(w => {
      setWorkout(w);
      setLoading(false);
    });
  }, [user, todayStr]);

  const handleLogSet = async (newEntryInfo: Omit<WorkoutEntry, 'id' | 'createdAt'>) => {
    if (!user) return;
    
    // Create actual entry
    const entry: WorkoutEntry = {
      ...newEntryInfo,
      id: generateId(),
      createdAt: Date.now()
    };

    let targetWorkoutId = workout?.id;

    // Optimistically update or create local workout state
    if (!workout) {
      const tempWorkout: Workout = {
        id: 'temp-id',
        date: todayStr,
        entries: [entry],
        createdAt: Date.now(),
        completed: false
      };
      setWorkout(tempWorkout);
      targetWorkoutId = (await createWorkout(user.uid, todayStr)).id;
      setWorkout({ ...tempWorkout, id: targetWorkoutId });
    } else {
      setWorkout({ ...workout, entries: [...workout.entries, entry] });
      if (!targetWorkoutId || targetWorkoutId === 'temp-id') return;
    }

    // Sync to Firestore
    await addEntryToWorkout(user.uid, targetWorkoutId!, entry);
  };

  const handleDeleteSet = async (setId: string) => {
    if (!user || !workout) return;
    const newEntries = workout.entries.filter(e => e.id !== setId);
    setWorkout({ ...workout, entries: newEntries });
    if (workout.id !== 'temp-id') {
      await updateWorkoutEntries(user.uid, workout.id, newEntries);
    }
  };

  const handleDeleteMovement = async (movementName: string) => {
    if (!user || !workout) return;
    const newEntries = workout.entries.filter(e => e.movementName !== movementName);
    setWorkout({ ...workout, entries: newEntries });
    // TODO: add 5-second undo toast
    if (workout.id !== 'temp-id') {
      await updateWorkoutEntries(user.uid, workout.id, newEntries);
    }
  };

  const handleDuplicateSet = async (entry: WorkoutEntry) => {
    await handleLogSet({
      movementName: entry.movementName,
      reps: entry.reps,
      weight: entry.weight,
      unit: entry.unit,
      notes: entry.notes
    });
  };

  const handleFinish = async () => {
    if (!finishConfirm) {
      setFinishConfirm(true);
      setTimeout(() => setFinishConfirm(false), 3000);
      return;
    }
    
    if (!user || !workout || workout.id === 'temp-id') return;
    await completeWorkout(user.uid, workout.id);
    setWorkout({ ...workout, completed: true });
    // Show success toast (TODO)
  };

  if (loading || !settings) {
    return (
      <div className="space-y-6 animate-fade-in">
        <SkeletonList count={1} />
        <SkeletonList count={2} />
      </div>
    );
  }

  const lastEntry = workout && workout.entries.length > 0 
    ? workout.entries[workout.entries.length - 1] 
    : null;

  const totalSets = workout ? workout.entries.length : 0;
  const totalVolume = workout ? workout.entries.reduce((acc, curr) => acc + (curr.weight * curr.reps), 0) : 0;

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Today</h1>
          <p className="text-color-text-tertiary text-sm mt-0.5 font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
        </div>
      </div>

      <WorkoutForm 
        onLogSet={handleLogSet} 
        lastEntry={lastEntry} 
        unit={settings.unit}
      />

      {totalSets > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-4 mt-8 px-1">
            <h2 className="text-lg font-bold">Logged Sets</h2>
            <span className="text-xs font-bold text-color-accent uppercase px-3 py-1 bg-color-accent-light rounded-full">
              {totalSets} Sets &middot; {totalVolume}{settings.unit}
            </span>
          </div>

          <WorkoutList 
            entries={workout!.entries} 
            unit={settings.unit}
            onDeleteSet={handleDeleteSet}
            onDuplicateSet={handleDuplicateSet}
            onDeleteMovement={handleDeleteMovement}
            onEditSet={() => {}} // TODO inline edit logic
          />

          <button 
            onClick={handleFinish}
            disabled={workout!.completed}
            className={`w-full mt-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-btn ${
              workout!.completed 
                ? 'bg-color-success text-white scale-95 shadow-none'
                : finishConfirm
                  ? 'bg-color-warning text-white scale-[0.98]'
                  : 'bg-color-accent text-color-text-on-accent active:scale-95'
            }`}
          >
            {workout!.completed ? 'Workout Finished!' : finishConfirm ? 'Tap again to confirm' : 'Finish Workout'}
          </button>
        </div>
      )}

      {totalSets === 0 && (
        <div className="mt-12 text-center text-color-text-tertiary flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-color-bg-tertiary flex items-center justify-center mb-4">
            <span className="text-2xl opacity-50">💪</span>
          </div>
          <p className="font-medium">No sets logged yet.</p>
          <p className="text-sm">Log your first set above to begin!</p>
        </div>
      )}
    </div>
  );
}
