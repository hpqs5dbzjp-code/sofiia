"use client";

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AIChat from "@/components/AIChat";
import DashboardPage from "./DashboardPage";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Index = () => {
  const { isLoggedIn, login, logout } = useAuth();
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
    } else {
      toast.error(result.error || "Login failed. Please check your credentials.");
    }
    setIsLoggingIn(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-4">
      <div className="text-center max-w-4xl mx-auto mb-8">
        <h1 className="text-5xl font-extrabold mb-6 leading-tight">Welcome to SofiIA</h1>
        <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
          Your intelligent platform for referrals, analytics, and financial management.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-6xl">
        {/* AI Chat Component - Always visible */}
        <div className="flex flex-col items-center justify-center">
          <AIChat />
        </div>

        {/* Conditional Content: Login/Register or Dashboard */}
        <div className="flex flex-col items-center justify-center">
          {!isLoggedIn ? (
            <Card className="w-full max-w-md p-6 space-y-6">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-center">Access Your Account</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full"
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full"
                />
                <Button onClick={handleLogin} disabled={isLoggingIn} className="w-full">
                  {isLoggingIn ? "Logging in..." : "Login"}
                </Button>
                <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                  Don't have an account?{" "}
                  <Link to="/register" className="text-blue-600 hover:underline">
                    Register here
                  </Link>
                </div>
                <p className="text-sm text-center text-muted-foreground mt-4">
                  Register or log in to access your personalized dashboard, generate referral links, and more.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="w-full">
              <div className="flex justify-end mb-4">
                <Button onClick={logout} variant="outline">Logout</Button>
              </div>
              <DashboardPage />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;