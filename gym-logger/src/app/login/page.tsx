"use client";

import { useAuth } from '@/components/providers/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';

export default function Login() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      router.replace('/');
    }
  }, [user, loading, router]);

  const handleLogin = async () => {
    try {
      setError('');
      await login();
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    }
  };

  if (loading || user) return null; // Let AuthGuard handle loaders

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-color-bg-primary">
      <div className="w-full max-w-sm bg-color-bg-secondary p-8 rounded-3xl shadow-card-lg card-depth relative overflow-hidden">
        
        {/* Decorative background circle */}
        <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-color-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-30px] left-[-30px] w-32 h-32 bg-color-accent-active/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center space-y-6">
          <div className="w-20 h-20 bg-color-accent rounded-2xl flex items-center justify-center shadow-btn mb-2 rotate-3 hover:rotate-0 transition-transform duration-300 ease-spring">
            <Dumbbell size={40} className="text-color-text-on-accent" />
          </div>
          
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-color-text-primary">Gym Logger</h1>
            <p className="text-color-text-secondary font-medium px-4">Log your workouts in seconds. Minimalist & fast.</p>
          </div>

          {error && (
            <div className="bg-color-danger/10 text-color-danger border border-color-danger/20 p-4 rounded-xl text-sm font-medium animate-stagger-in w-full text-center">
              {error}
            </div>
          )}

          <button 
            onClick={handleLogin}
            className="w-full py-4 mt-4 bg-color-bg-secondary border border-color-border rounded-xl font-bold hover:bg-color-bg-tertiary active:scale-95 shadow-sm active:shadow-card-pressed flex items-center justify-center space-x-3 transition-colors"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z"/>
                <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z"/>
                <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z"/>
                <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z"/>
              </g>
            </svg>
            <span className="text-color-text-primary">Sign in with Google</span>
          </button>
        </div>
      </div>
    </div>
  );
}
