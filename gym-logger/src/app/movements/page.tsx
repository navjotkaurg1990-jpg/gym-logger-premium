"use client";

import { useAuth } from '@/components/providers/AuthContext';
import { useState, useEffect } from 'react';
import { getMovements, Movement } from '@/lib/firestore';
import { SkeletonList } from '@/components/ui/Skeleton';

export default function MovementsPage() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchMovements = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getMovements(user.uid);
    setMovements(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchMovements();
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-6 pt-6">
        <SkeletonList count={5} />
      </div>
    );
  }

  const filtered = movements.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4 pb-20 pt-6">
      <h1 className="text-3xl font-bold tracking-tight mb-4">Movements</h1>
      
      <input 
        type="text" 
        placeholder="Search movements..." 
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full bg-color-bg-secondary border border-color-border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-color-accent transition-all"
      />

      <div className="bg-color-bg-secondary rounded-2xl shadow-card overflow-hidden">
        {filtered.slice(0, 50).map(m => (
          <div key={m.id} className="p-4 border-b border-color-border last:border-0 flex justify-between items-center bg-color-bg-secondary hover:bg-color-bg-tertiary transition-colors">
            <div>
              <div className="font-bold text-color-text-primary">{m.name}</div>
              <div className="text-xs text-color-text-tertiary font-medium">{m.category}</div>
            </div>
          </div>
        ))}
        {filtered.length > 50 && (
          <div className="p-4 text-center text-sm font-bold text-color-text-tertiary">
            + {filtered.length - 50} more
          </div>
        )}
      </div>
    </div>
  );
}
