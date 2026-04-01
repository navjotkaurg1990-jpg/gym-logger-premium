"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { getMovements, saveMovement, getTemplates, saveTemplate } from '@/lib/firestore';
import { defaultMovements, defaultTemplates } from '@/lib/seed';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {}
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Seed default data if none exists
        try {
          const movements = await getMovements(user.uid);
          if (movements.length === 0) {
            console.log("Seeding default movements...");
            for (const m of defaultMovements) {
              await saveMovement(user.uid, m);
            }
          }
          const templates = await getTemplates(user.uid);
          if (templates.length === 0) {
            console.log("Seeding default templates...");
            for (const t of defaultTemplates) {
              await saveTemplate(user.uid, t);
            }
          }
        } catch (error) {
          console.error("Error seeding data:", error);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
      } else {
        console.error("Login failed", error);
        throw error;
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
