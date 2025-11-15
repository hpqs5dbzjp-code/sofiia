"use client";

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { toast } from 'sonner';
import AdminPanel from '@/components/AdminPanel';
import { useTranslation } from 'react-i18next';

const AdminPage: React.FC = () => {
  const { isAdmin, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    if (!isLoggedIn) {
      toast.error(t("admin_login_required_toast"));
      navigate('/');
    } else if (!isAdmin) {
      toast.error(t("admin_access_denied_toast"));
      navigate('/');
    }
  }, [isLoggedIn, isAdmin, navigate, t]);

  if (!isLoggedIn || !isAdmin) {
    return null; // Or a loading spinner, or a simple message
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AdminPanel />
    </div>
  );
};

export default AdminPage;