"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import AIChat from "@/components/AIChat";
import DashboardPage from "./DashboardPage";
import { useAuth } from "@/context/AuthContext";
import LoginRegisterModal from "@/components/LoginRegisterModal";
import { toast } from "sonner";

const Index = () => {
  const { isLoggedIn, logout } = useAuth();
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState(false);

  const videoInstructionsLink = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // Example link

  const handleAIChatCommand = (command: 'showDashboard' | 'purchase' | 'help') => {
    if (command === 'showDashboard') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info("Please log in or register to view your dashboard.");
      } else {
        // Dashboard is already conditionally rendered, no explicit action needed here
        toast.info("Your dashboard is displayed below.");
      }
    } else if (command === 'purchase') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info("Please log in or register to make a purchase.");
      } else {
        toast.info("Redirecting you to the purchase flow (not implemented yet).");
        // In a real app, you'd navigate to a purchase page or open a purchase modal
      }
    } else if (command === 'help') {
      toast.info(`Here's some help! You can watch our video instructions: ${videoInstructionsLink}`);
      // In a real app, you might display a help section or a more detailed response
    }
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
          <AIChat onCommandRecognized={handleAIChatCommand} />
        </div>

        {/* Conditional Content: Dashboard for logged-in users */}
        <div className="flex flex-col items-center justify-center">
          {isLoggedIn && (
            <div className="w-full">
              <div className="flex justify-end mb-4">
                <Button onClick={logout} variant="outline">Logout</Button>
              </div>
              <DashboardPage />
            </div>
          )}
          {!isLoggedIn && (
            <div className="w-full max-w-md p-6 text-center text-muted-foreground">
              <p className="mb-4">Log in or register to access your personalized dashboard and features.</p>
              <Button onClick={() => setShowLoginRegisterModal(true)}>Login / Register</Button>
            </div>
          )}
        </div>
      </div>

      <LoginRegisterModal
        isOpen={showLoginRegisterModal}
        onClose={() => setShowLoginRegisterModal(false)}
      />
    </div>
  );
};

export default Index;