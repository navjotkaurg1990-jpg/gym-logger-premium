"use client";

import { useAuth } from '@/components/providers/AuthContext';
import { useSettings } from '@/components/providers/SettingsContext';
import { useState, useEffect } from 'react';
import { getTemplates, Template } from '@/lib/firestore';
import { SkeletonList } from '@/components/ui/Skeleton';
import { StaggeredList } from '@/components/ui/StaggeredList';

export default function TemplatesPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTemplates = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getTemplates(user.uid);
    setTemplates(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTemplates();
  }, [user]);

  if (loading || !settings) {
    return (
      <div className="space-y-6 pt-6">
        <SkeletonList count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 pt-6">
      <h1 className="text-3xl font-bold tracking-tight mb-6">Templates</h1>
      
      {templates.length === 0 ? (
        <p className="text-color-text-tertiary text-center mt-12">No templates found.</p>
      ) : (
        <StaggeredList>
          {templates.map(tmpl => (
            <div key={tmpl.id} className="bg-color-bg-secondary rounded-2xl p-5 shadow-card card-depth">
              <h3 className="font-bold text-xl text-color-accent mb-2">{tmpl.name}</h3>
              <p className="text-color-text-tertiary text-sm mb-4">
                {tmpl.entries.map(e => e.movementName).join(', ')}
              </p>
              <div className="flex space-x-3">
                <button className="flex-1 bg-color-accent text-color-text-on-accent py-3 rounded-xl font-bold shadow-btn hover:shadow-btn-hover active:scale-95 transition-all">
                  Load Template
                </button>
              </div>
            </div>
          ))}
        </StaggeredList>
      )}
    </div>
  );
}
