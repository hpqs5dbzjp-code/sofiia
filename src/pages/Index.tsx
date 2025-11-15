"use client";

import { useState, useRef, useEffect } from "react";
import AIChat from "@/components/AIChat";
import DashboardPage from "./DashboardPage";
import { useAuth } from "@/context/AuthContext";
import LoginRegisterModal from "@/components/LoginRegisterModal";
import { toast } from "sonner";
import Sidebar from "@/components/Sidebar";
import HelpModal from "@/components/HelpModal";
import CartModal from "@/components/CartModal"; // Mobile Sheet
import FloatingCartButton from "@/components/FloatingCartButton"; // Simplified for mobile
import FloatingCartWidget from "@/components/FloatingCartWidget"; // New desktop widget
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom"; // Import useNavigate

const Index = () => {
  const { isLoggedIn, isAdmin } = useAuth();
  const isMobile = useIsMobile();
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showDashboardContent, setShowDashboardContent] = useState(false);
  const [activeSection, setActiveSection] = useState<'chat' | 'dashboard' | 'cart' | 'help' | 'home'>('chat');
  const { t } = useTranslation();
  const navigate = useNavigate(); // Initialize useNavigate

  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoggedIn) {
      if (isAdmin) {
        navigate('/admin'); // Redirect admin to admin page
      } else if (!showDashboardContent) {
        setShowDashboardContent(true);
        setActiveSection('dashboard');
      }
    } else if (!isLoggedIn && showDashboardContent) {
      setShowDashboardContent(false);
      setActiveSection('chat');
    }
  }, [isLoggedIn, isAdmin, showDashboardContent, navigate]);

  const handleAIChatCommand = (command: 'showDashboard' | 'purchase' | 'help') => {
    if (command === 'showDashboard') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info(t("dashboard_login_info_toast"));
      } else {
        setShowDashboardContent(true);
        setActiveSection('dashboard');
        toast.info(t("dashboard_displayed_info_toast"));
      }
    } else if (command === 'purchase') {
      if (!isLoggedIn) {
        setShowLoginRegisterModal(true);
        toast.info(t("purchase_login_info_toast"));
      } else {
        setShowCartModal(true); // For mobile, this opens the sheet. For desktop, FloatingCartWidget handles its own state.
        setActiveSection('cart');
        toast.info(t("opening_cart_info_toast"));
      }
    } else if (command === 'help') {
      setShowHelpModal(true);
      setActiveSection('help');
      toast.info(t("help_info_toast"));
    }
  };

  const mainContentMarginClass = isMobile
    ? "ml-0"
    : "lg:ml-[var(--sidebar-width)]"; // Use CSS variable for consistency

  const mainContentWidthClass = isMobile
    ? "w-full"
    : "lg:w-[calc(100%-var(--sidebar-width))]"; // Use CSS variable

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        onToggleDashboard={setShowDashboardContent}
        showDashboardContent={showDashboardContent}
        onShowLoginRegister={() => setShowLoginRegisterModal(true)}
        onShowHelp={() => setShowHelpModal(true)}
        activeSection={activeSection}
        onSetActiveSection={setActiveSection}
      />

      <div className={cn(
        "flex-1 flex flex-col p-4 transition-all duration-300 ease-in-out",
        mainContentMarginClass,
        mainContentWidthClass,
        "min-h-screen"
      )}>
        <div className="flex-1 flex flex-col w-full">
          <div ref={chatRef} className="flex-1 flex flex-col">
            <AIChat onCommandRecognized={handleAIChatCommand} />
          </div>

          {isLoggedIn && showDashboardContent && (
            <div className="w-full mt-8 flex-1">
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

      {/* Conditional rendering for Cart UI - hidden for admins */}
      {!isAdmin && (isMobile ? (
        <>
          <CartModal
            isOpen={showCartModal}
            onClose={() => setShowCartModal(false)}
            onShowLoginRegister={() => setShowLoginRegisterModal(true)}
          />
          <FloatingCartButton onShowCart={() => setShowCartModal(true)} />
        </>
      ) : (
        <FloatingCartWidget
          onShowLoginRegister={() => setShowLoginRegisterModal(true)}
        />
      ))}
    </div>
  );
};

export default Index;