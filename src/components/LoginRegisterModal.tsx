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

interface LoginRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginRegisterModal: React.FC<LoginRegisterModalProps> = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    toast.loading("Logging in...");
    const result = await apiService.login({ email, password });
    toast.dismiss();
    if (result.success && result.data?.userId) {
      login(result.data.userId);
      toast.success("Logged in successfully!");
      onClose(); // Close modal on successful login
    } else {
      toast.error(result.error || "Login failed. Please check your credentials.");
    }
    setIsLoggingIn(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center">Access Your Account</DialogTitle>
          <DialogDescription className="text-center">
            Log in to view your dashboard, generate referral links, and more.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="col-span-3"
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="col-span-3"
          />
          <Button onClick={handleLogin} disabled={isLoggingIn} className="w-full">
            {isLoggingIn ? "Logging in..." : "Login"}
          </Button>
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <Link to="/register" className="text-blue-600 hover:underline" onClick={onClose}>
              Register here
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginRegisterModal;