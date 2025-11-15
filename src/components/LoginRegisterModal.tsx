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
import { useTranslation } from "react-i18next"; // Import useTranslation

interface LoginRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginRegisterModal: React.FC<LoginRegisterModalProps> = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const { t } = useTranslation(); // Initialize useTranslation
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    toast.loading(t("login")); // Use translation
    const result = await apiService.login({ email, password });
    toast.dismiss();
    if (result.success && result.data?.userId) {
      login(result.data.userId);
      toast.success(t("login_success_toast")); // Use translation
      onClose();
    } else {
      toast.error(result.error || t("login_failed_toast")); // Use translation
    }
    setIsLoggingIn(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center">{t("login_register_modal_title")}</DialogTitle>
          <DialogDescription className="text-center">
            {t("login_register_modal_description")}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            type="email"
            placeholder={t("email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="col-span-3"
          />
          <Input
            type="password"
            placeholder={t("password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="col-span-3"
          />
          <Button onClick={handleLogin} disabled={isLoggingIn} className="w-full">
            {isLoggingIn ? t("login") + "..." : t("login")}
          </Button>
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            {t("dont_have_account")}{" "}
            <Link to="/register" className="text-blue-600 hover:underline" onClick={onClose}>
              {t("register_here")}
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginRegisterModal;