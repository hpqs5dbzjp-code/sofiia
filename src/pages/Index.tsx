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
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslation } from "react-i18next"; // Import useTranslation
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button"; // Import Button component

const fullySupportedLanguages = ['en', 'es', 'fr', 'de', 'zh', 'ja', 'ar', 'hi', 'ru', 'pt']; // List of languages with full translation files

const Index = () => {
  const { isLoggedIn } = useAuth();
  const isMobile = useIsMobile();
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showDashboardContent, setShowDashboardContent] = useState(false);
  const [activeSection, setActiveSection] = useState<'chat' | 'dashboard' | 'cart' | 'help' | 'home'>('chat');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showTranslationNotice, setShowTranslationNotice] = useState(false); // State for translation notice
  const { t, i18n } = useTranslation(); // Initialize useTranslation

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

  useEffect(() => {
    // Check if the current language is fully supported
    if (!fullySupportedLanguages.includes(i18n.language)) {
      setShowTranslationNotice(true);
    } else {
      setShowTranslationNotice(false);
    }
  }, [i18n.language]); // Re-run when language changes

  const scrollToChat = () => {
    chatRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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
        setShowCartModal(true); // Open cart modal for purchase flow
        setActiveSection('cart');
        toast.info(t("opening_cart_info_toast"));
      }
    } else if (command === 'help') {
      setShowHelpModal(true);
      setActiveSection('help');
      toast.info(t("help_info_toast"));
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
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={toggleSidebarCollapse}
      />

      <div className={cn(
        "flex-1 flex flex-col p-4 transition-all duration-300 ease-in-out",
        mainContentMarginClass,
        mainContentWidthClass,
        "min-h-screen"
      )}>
        {showTranslationNotice && (
          <Alert className="mb-4 bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950 dark:border-yellow-700 dark:text-yellow-200">
            <XCircle className="h-4 w-4" />
            <AlertTitle>{t("translation_notice_title")}</AlertTitle>
            <AlertDescription>
              {t("translation_notice_description")}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTranslationNotice(false)}
                className="ml-auto p-0 h-auto text-yellow-800 dark:text-yellow-200 hover:bg-transparent"
              >
                {t("dismiss")}
              </Button>
            </AlertDescription>
          </Alert>
        )}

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
      <CartModal
        isOpen={showCartModal}
        onClose={() => setShowCartModal(false)}
        onShowLoginRegister={() => setShowLoginRegisterModal(true)}
      />
    </div>
  );
};

export default Index;