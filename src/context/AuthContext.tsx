"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useSession } from './SessionContextProvider'; // Import useSession
import { supabase } from '@/integrations/supabase/client'; // Import supabase client

interface AuthContextType {
  isLoggedIn: boolean;
  userId: string | null;
  isAdmin: boolean;
  userRole: string | null; // Added userRole to context type
  login: (id: string) => void; // Keep for now, but will be less used directly
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { session, isLoading: isSessionLoading } = useSession(); // Get session and loading state from SessionContext
  const { t } = useTranslation();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string | null>(null); // New state for user role
  const [isAuthLoading, setIsAuthLoading] = useState(true); // New loading state for AuthContext specific logic

  useEffect(() => {
    const updateAuthStatus = async () => {
      setIsAuthLoading(true);
      if (session?.user) {
        setUserId(session.user.id);
        setIsLoggedIn(true);

        // Fetch user role from public.profiles table
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();

        if (error) {
          console.error("Error fetching user profile:", error);
          setIsAdmin(false);
          setUserRole(null); // Set role to null on error
        } else if (profile) {
          setIsAdmin(profile.role === 'admin');
          setUserRole(profile.role); // Set user role
        } else {
          setIsAdmin(false);
          setUserRole(null); // Set role to null if no profile
        }
      } else {
        setUserId(null);
        setIsLoggedIn(false);
        setIsAdmin(false);
        setUserRole(null); // Clear role on logout
      }
      setIsAuthLoading(false);
    };

    if (!isSessionLoading) {
      updateAuthStatus();
    }
  }, [session, isSessionLoading]);

  // This login function is now primarily for internal use by Registration/Login modals
  // The actual session management is handled by SessionContextProvider and Supabase.auth.onAuthStateChange
  const login = (_id: string) => { // 'id' renamed to '_id'
    // This function is mostly a trigger for AuthContext to re-evaluate session
    // The actual login happens via apiService.login which calls supabase.auth.signInWithPassword
    // and then SessionContextProvider updates the session.
    // We can keep it for consistency, but its direct effect on isLoggedIn/userId will be overridden by useEffect.
    // For now, we'll just show a toast.
    toast.success(t("login_success_toast"));
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Supabase logout error:", error);
      toast.error(error.message || t("logout_failed_toast"));
    } else {
      toast.info(t("logout_info_toast"));
      // SessionContextProvider will handle clearing session state
    }
  };

  // If both session and auth specific logic are loading, show loading state
  if (isSessionLoading || isAuthLoading) {
    return <div>Loading authentication...</div>; // Or a proper loading spinner
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, userId, isAdmin, userRole, login, logout }}>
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