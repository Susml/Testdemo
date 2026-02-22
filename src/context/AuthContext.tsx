'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  username: string;
  avatar?: string;
  vipLevel: number; // 0: Free, 1: Silver, 2: Gold, 3: Diamond
  analysisQuota: {
    total: number;
    used: number;
  };
  token: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password?: string) => Promise<void>;
  logout: () => void;
  register: (username: string, password?: string) => Promise<void>;
  updateQuota: (used: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('jsp_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse user data', e);
        localStorage.removeItem('jsp_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password?: string) => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock User Generation
    const mockUser: User = {
      id: `user_${Date.now()}`,
      username: username,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      vipLevel: username.includes('admin') || username.includes('vip') ? 2 : 0,
      analysisQuota: {
        total: username.includes('admin') ? 9999 : 50,
        used: 0
      },
      token: 'mock_jwt_token_' + Date.now()
    };

    setUser(mockUser);
    localStorage.setItem('jsp_user', JSON.stringify(mockUser));
    setIsLoading(false);
  };

  const register = async (username: string, password?: string) => {
    return login(username, password); // For mock, register = login
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('jsp_user');
  };

  const updateQuota = (usedDelta: number) => {
    if (!user) return;
    const newUser = {
        ...user,
        analysisQuota: {
            ...user.analysisQuota,
            used: user.analysisQuota.used + usedDelta
        }
    };
    setUser(newUser);
    localStorage.setItem('jsp_user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register, updateQuota }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}