"use client";

import { useAuth } from '@/components/providers/AuthContext';
import { useSettings } from '@/components/providers/SettingsContext';
import { useState, useEffect } from 'react';
import { getWorkouts, Workout, deleteWorkout } from '@/lib/firestore';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StaggeredList } from '@/components/ui/StaggeredList';
import { Trash2 } from 'lucide-react';

export default function HistoryPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkouts = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getWorkouts(user.uid);
    setWorkouts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchWorkouts();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (confirm('Are you sure you want to delete this workout?')) {
      await deleteWorkout(user.uid, id);
      setWorkouts(workouts.filter(w => w.id !== id));
    }
  };

  if (loading || !settings) {
    return (
      <div className="space-y-6 pt-6">
        <SkeletonList count={4} />
      </div>
    );
  }

  // Group by week - simplified version
  return (
    <div className="space-y-6 pb-20 pt-6">
      <h1 className="text-3xl font-bold tracking-tight mb-6">History</h1>
      
      {workouts.length === 0 ? (
        <p className="text-color-text-tertiary text-center mt-12">No previous workouts found.</p>
      ) : (
        <StaggeredList>
          {workouts.map(workout => (
            <div key={workout.id} className="bg-color-bg-secondary rounded-2xl p-5 shadow-card card-depth">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-lg">{workout.date}</h3>
                  <p className="text-color-text-tertiary text-sm">
                    {workout.entries.length} sets logged
                  </p>
                </div>
                <button 
                  onClick={() => handleDelete(workout.id)}
                  className="p-2 text-color-text-tertiary hover:text-color-danger transition-colors bg-color-bg-tertiary rounded-full"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <div className="space-y-2 mt-4 pt-4 border-t border-color-border">
                {workout.entries.slice(0, 3).map(e => (
                  <div key={e.id} className="text-sm font-medium text-color-text-secondary flex justify-between">
                    <span>{e.movementName}</span>
                    <span>{e.weight}{settings.unit} &times; {e.reps}</span>
                  </div>
                ))}
                {workout.entries.length > 3 && (
                  <div className="text-xs text-color-text-tertiary font-bold uppercase mt-2">
                    + {workout.entries.length - 3} more sets
                  </div>
                )}
              </div>
            </div>
          ))}
        </StaggeredList>
      )}
    </div>
  );
}
