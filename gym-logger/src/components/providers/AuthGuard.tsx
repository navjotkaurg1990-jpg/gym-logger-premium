"use client";

import { useAuth } from '@/components/providers/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { SkeletonList } from '../ui/Skeleton';
import { BottomNav } from '../layout/BottomNav';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user && pathname !== '/login') {
      router.replace('/login');
    }
  }, [user, loading, router, pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <SkeletonList count={4} />
        </div>
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    return null; 
  }

  return (
    <>
      {children}
      {user && pathname !== '/login' && <BottomNav />}
    </>
  );
}
