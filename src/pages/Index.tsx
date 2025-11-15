"use client";

import { useState, useRef, useEffect } from "react";
import AIChat from "@/components/AIChat";
import DashboardPage from "./DashboardPage";
import { useAuth } from "@/context/AuthContext";
import LoginRegisterModal from "@/components/LoginRegisterModal";
import { toast } from "sonner";
import Sidebar from "@/components/Sidebar";
import HelpModal from "@/components/HelpModal";
import CartModal from "@/components/CartModal";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile"; // Import useIsMobile

const Index = () => {
  const { isLoggedIn } = useAuth();
  const isMobile = useIsMobile(); // Use the hook
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showDashboardContent, setShowDashboardContent] = useState(false);
  const [activeSection, setActiveSection] = useState<'chat' | 'dashboard' | 'cart' | 'help' | 'home'>('chat');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // New state for sidebar collapse

  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // When user logs in, automatically show dashboard and set active section
    if (isLoggedIn && !showDashboardContent) {
      setShowDashboardContent(true);
      setActiveSection('dashboard');
    } else if (!isLoggedIn && showDashboardContent) {
      // If logged out, hide dashboard
      setShowDashboardContent(false);
      setActiveSection('chat'); // Default to chat
    }
  }, [isLoggedIn, showDashboardContent]);

  const scrollToChat = () => {
    chatRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAIChatCommand = (command: 'showDashboard' | 'purchase' | 'help') => {
    if (command === 'showDashboard') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info("Please log in or register to view your dashboard.");
      } else {
        setShowDashboardContent(true);
        setActiveSection('dashboard');
        toast.info("Your dashboard is displayed.");
      }
    } else if (command === 'purchase') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info("Please log in or register to make a purchase.");
      } else {
        setShowCartModal(true); // Open cart modal for purchase flow
        setActiveSection('cart');
        toast.info("Opening your cart for purchase.");
      }
    } else if (command === 'help') {
      setShowHelpModal(true);
      setActiveSection('help');
      toast.info("Opening help and instructions.");
    }
  };

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // Determine the margin-left for the main content based on sidebar state
  const mainContentMarginClass = isMobile
    ? "ml-0" // No margin on mobile, sidebar is a sheet
    : isSidebarCollapsed
      ? "lg:ml-[60px]" // Collapsed sidebar width
      : "lg:ml-[250px]"; // Expanded sidebar width

  // Determine the width for the main content based on sidebar state
  const mainContentWidthClass = isMobile
    ? "w-full" // Full width on mobile
    : isSidebarCollapsed
      ? "lg:w-[calc(100%-60px)]" // Collapsed sidebar width
      : "lg:w-[calc(100%-250px)]"; // Expanded sidebar width

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Sidebar
        onToggleDashboard={setShowDashboardContent}
        showDashboardContent={showDashboardContent}
        onShowLoginRegister={() => setShowLoginRegisterModal(true)}
        onShowHelp={() => setShowHelpModal(true)}
        onShowCart={() => setShowCartModal(true)}
        onScrollToChat={scrollToChat}
        activeSection={activeSection}
        onSetActiveSection={setActiveSection}
        isCollapsed={isSidebarCollapsed} // Pass state
        toggleCollapse={toggleSidebarCollapse} // Pass toggle function
      />

      <div className={cn(
        "flex-1 flex flex-col p-4 transition-all duration-300 ease-in-out",
        mainContentMarginClass, // Apply dynamic margin
        mainContentWidthClass, // Apply dynamic width
        "min-h-screen" // Ensure it stretches vertically
      )}>
        <div className="text-center max-w-4xl mx-auto mb-8">
          <h1 className="text-5xl font-extrabold mb-6 leading-tight">Welcome to SofiIA</h1>
          <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">
            Your intelligent platform for referrals, analytics, and financial management.
          </p>
        </div>

        {/* This div will now take up the remaining height and width */}
        <div className="flex-1 flex flex-col w-full">
          {/* AI Chat Component - Always visible */}
          <div ref={chatRef} className="flex-1 flex flex-col"> {/* This needs to stretch vertically */}
            <AIChat onCommandRecognized={handleAIChatCommand} />
          </div>

          {/* Conditional Content: Dashboard for logged-in users, toggled by sidebar */}
          {isLoggedIn && showDashboardContent && (
            <div className="w-full mt-8 flex-1"> {/* Dashboard also needs to stretch */}
              <DashboardPage />
            </div>
          )}
        </div>
      </div>

      <LoginRegisterModal
        isOpen={showLoginRegisterModal}
        onClose={() => setShowLoginRegisterModal(false)}
      />
      <HelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
      <CartModal
        isOpen={showCartModal}
        onClose={() => setShowCartModal(false)}
        onShowLoginRegister={() => setShowLoginRegisterModal(true)}
      />
    </div>
  );
};

export default Index;