"use client";

import { useState } from "react";
import AIChat from "@/components/AIChat";
import DashboardPage from "./DashboardPage";
import { useAuth } from "@/context/AuthContext";
import LoginRegisterModal from "@/components/LoginRegisterModal";
import { toast } from "sonner";
import Sidebar from "@/components/Sidebar"; // Import the new Sidebar component
import { cn } from "@/lib/utils"; // Import cn for conditional class names

const Index = () => {
  const { isLoggedIn } = useAuth();
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState(false);
  const [showDashboardContent, setShowDashboardContent] = useState(false); // State to control dashboard visibility

  const videoInstructionsLink = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // Example link

  const handleAIChatCommand = (command: 'showDashboard' | 'purchase' | 'help') => {
    if (command === 'showDashboard') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info("Please log in or register to view your dashboard.");
      } else {
        setShowDashboardContent(true); // Show dashboard if logged in
        toast.info("Your dashboard is displayed.");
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
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Sidebar
        onToggleDashboard={setShowDashboardContent}
        showDashboardContent={showDashboardContent}
      />

      <div className={cn(
        "flex-1 flex flex-col items-center justify-center p-4 transition-all duration-300 ease-in-out",
        "lg:ml-[250px]" // Offset for desktop sidebar
      )}>
        <div className="text-center max-w-4xl mx-auto mb-8">
          <h1 className="text-5xl font-extrabold mb-6 leading-tight">Welcome to SofiIA</h1>
          <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
            Your intelligent platform for referrals, analytics, and financial management.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 w-full max-w-6xl">
          {/* AI Chat Component - Always visible */}
          <div className="flex flex-col items-center justify-center">
            <AIChat onCommandRecognized={handleAIChatCommand} />
          </div>

          {/* Conditional Content: Dashboard for logged-in users, toggled by sidebar */}
          {isLoggedIn && showDashboardContent && (
            <div className="w-full mt-8">
              <DashboardPage />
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