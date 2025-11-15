"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next'; // Import useTranslation

interface AuthContextType {
  isLoggedIn: boolean;
  userId: string | null;
  isAdmin: boolean; // Added isAdmin
  login: (id: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false); // Added isAdmin state
  const { t } = useTranslation(); // Initialize useTranslation

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      setUserId(storedUserId);
      setIsLoggedIn(true);
      // For demonstration: set isAdmin based on a specific user ID
      // In a real app, this would involve fetching user roles from a backend/Supabase profile
      setIsAdmin(storedUserId === 'admin-user-id');
    }
  }, []);

  const login = (id: string) => {
    setIsLoggedIn(true);
    setUserId(id);
    localStorage.setItem('userId', id);
    // For demonstration: set isAdmin based on a specific user ID
    setIsAdmin(id === 'admin-user-id');
    toast.success(t("login_success_toast")); // Use translation
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUserId(null);
    setIsAdmin(false); // Reset isAdmin on logout
    localStorage.removeItem('userId');
    toast.info(t("logout_info_toast")); // Use translation
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, userId, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};