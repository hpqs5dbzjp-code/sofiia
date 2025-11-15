"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { supabase } from '@/integrations/supabase/client'; // Import supabase client

interface LoginRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginRegisterModal: React.FC<LoginRegisterModalProps> = ({ isOpen, onClose }) => {
  const { login } = useAuth(); // Removed isAdmin as it's not directly used here
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setIsLoggingIn(true);
    toast.loading(t("login"));
    const result = await apiService.login({ email, password });
    toast.dismiss();
    if (result.success && result.data?.userId) {
      login(result.data.userId);
      toast.success(t("login_success_toast"));
      onClose();
      
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', result.data.userId)
        .single();

      if (!profileError && profileData?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }

    } else {
      toast.error(result.error || t("login_failed_toast"));
    }
    setIsLoggingIn(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-card text-card-foreground rounded-lg shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-center">{t("login_register_modal_title")}</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            {t("login_register_modal_description")}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            type="email"
            placeholder={t("email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="col-span-3 bg-input text-foreground border-border"
          />
          <Input
            type="password"
            placeholder={t("password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="col-span-3 bg-input text-foreground border-border"
          />
          <Button onClick={handleLogin} disabled={isLoggingIn} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-md">
            {isLoggingIn ? t("login") + "..." : t("login")}
          </Button>
          <div className="text-center text-sm text-muted-foreground">
            {t("dont_have_account")}{" "}
            <Link to="/register" className="text-primary hover:underline" onClick={onClose}>
              {t("register_here")}
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginRegisterModal;