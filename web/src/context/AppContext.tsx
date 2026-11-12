'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserProfile, Consultation, FavoriteItem } from '@/lib/types';

interface AppContextType {
  user: User | null;
  profile: UserProfile | null;
  consultations: Consultation[];
  favorites: FavoriteItem[];
  isAdminMode: boolean;
  isHydrated: boolean;
  setIsAdminMode: (admin: boolean) => void;
  setUser: (user: User | null) => void;
  pendingModelCount: number;
  setPendingModelCount: (count: number) => void;
  refreshPendingCount: () => Promise<void>;
  refreshUserData: () => Promise<void>;
  refreshConsultations: () => Promise<void>;
  refreshFavorites: () => Promise<void>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_USER: User = {
  id: 'u-1',
  email: 'michael@example.com',
  fullName: 'Michael Tekle',
  role: 'user',
  isVerified: true,
  createdAt: '2026-10-15T09:00:00Z',
};

const DEFAULT_PROFILE: UserProfile = {
  userId: 'u-1',
  fullName: 'Michael Tekle',
  shoeSize: '42',
  budgetFrom: 1500,
  budgetTo: 4000,
  footWidth: 'regular',
  archType: 'medium',
  activities: ['Walking', 'Casual'],
  preferredBrands: ['Nike', 'Adidas', 'Anbessa']
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [user, setUserState] = useState<User | null>(DEFAULT_USER);
  const [profile, setProfile] = useState<UserProfile | null>(DEFAULT_PROFILE);

  // Load persisted user session from localStorage only after initial client mount
  // to avoid SSR/client HTML hydration mismatches
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('shoe_advisor_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.id) {
            setUserState(parsed);
          }
        }
      }
    } catch (e) {
      console.error('Failed to parse shoe_advisor_user from localStorage', e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const setUser = (newUser: User | null) => {
    setUserState(newUser);
    if (typeof window !== 'undefined') {
      try {
        if (newUser) {
          localStorage.setItem('shoe_advisor_user', JSON.stringify(newUser));
        } else {
          localStorage.removeItem('shoe_advisor_user');
        }
      } catch (e) {}
    }
  };

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [pendingModelCount, setPendingModelCount] = useState<number>(0);

  const refreshPendingCount = async () => {
    try {
      const res = await fetch('/api/admin/submissions');
      if (res.ok) {
        const data = await res.json();
        const pending = (data.submissions || []).filter((s: any) => s.status === 'pending').length;
        setPendingModelCount(pending);
      }
    } catch (e) {
      console.error('Failed to load pending submissions count', e);
    }
  };

  const refreshUserData = async () => {
    try {
      const res = await fetch(`/api/auth/me?userId=${user?.id || 'u-1'}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setProfile(data.profile);
      }
    } catch (e) {
      console.error('Failed to load user', e);
    }
  };

  const refreshConsultations = async () => {
    try {
      const res = await fetch(`/api/consultations?userId=${user?.id || 'u-1'}`);
      if (res.ok) {
        const data = await res.json();
        setConsultations(data.consultations || []);
      }
    } catch (e) {
      console.error('Failed to load consultations', e);
    }
  };

  const refreshFavorites = async () => {
    try {
      const res = await fetch(`/api/favorites?userId=${user?.id || 'u-1'}`);
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.favorites || []);
      }
    } catch (e) {
      console.error('Failed to load favorites', e);
    }
  };

  const logout = () => {
    setUser(null);
    setProfile(null);
    window.location.href = '/signed-out';
  };

  useEffect(() => {
    refreshConsultations();
    refreshFavorites();
    refreshPendingCount();
  }, [user]);

  return (
    <AppContext.Provider
      value={{
        user,
        profile,
        consultations,
        favorites,
        isAdminMode,
        isHydrated,
        setIsAdminMode,
        setUser,
        pendingModelCount,
        setPendingModelCount,
        refreshPendingCount,
        refreshUserData,
        refreshConsultations,
        refreshFavorites,
        logout
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

