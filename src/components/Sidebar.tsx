"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Menu,
  LayoutDashboard,
  HelpCircle,
  LogOut,
  Home,
  User,
  Link as LinkIcon,
  Settings,
  Sparkles,
  ShieldCheck, // Added for Admin Panel
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { toast } from "sonner";
import LanguageSelector from "./LanguageSelector";
import { useNavigate } from "react-router-dom"; // Import useNavigate

interface SidebarProps {
  onToggleDashboard: (show: boolean) => void;
  showDashboardContent: boolean;
  onShowLoginRegister: () => void;
  onShowHelp: () => void;
  activeSection: 'chat' | 'dashboard' | 'cart' | 'help' | 'home';
  onSetActiveSection: (section: 'chat' | 'dashboard' | 'cart' | 'help' | 'home') => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  onToggleDashboard,
  showDashboardContent,
  onShowLoginRegister,
  onShowHelp,
  activeSection,
  onSetActiveSection,
}) => {
  const { isLoggedIn, logout, userId, isAdmin } = useAuth(); // Get isAdmin
  const {  } = useCart();
  const isMobile = useIsMobile();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate(); // Initialize useNavigate

  const handleLogout = () => {
    logout();
    onToggleDashboard(false);
    onSetActiveSection('home');
    if (isMobile) setIsSheetOpen(false);
    navigate('/'); // Redirect to home after logout
  };

  const handleDashboardClick = () => {
    onToggleDashboard(true);
    onSetActiveSection('dashboard');
    if (isMobile) setIsSheetOpen(false);
    navigate('/dashboard'); // Navigate to dashboard page
  };

  const handleHelpClick = () => {
    onToggleDashboard(false);
    onShowHelp();
    onSetActiveSection('help');
    if (isMobile) setIsSheetOpen(false);
  };

  const handleHomeClick = () => {
    onToggleDashboard(false);
    onSetActiveSection('home');
    if (isMobile) setIsSheetOpen(false);
    navigate('/'); // Navigate to home page
  };

  const handleAdminClick = () => {
    onToggleDashboard(false); // Admin panel is a separate view
    onSetActiveSection('home'); // Admin panel is not 'chat' or 'dashboard'
    if (isMobile) setIsSheetOpen(false);
    navigate('/admin'); // Navigate to admin page
  };

  const renderMenuItem = (
    icon: React.ElementType,
    labelKey: string,
    onClick: () => void,
    isActive: boolean,
    showBadge?: number,
    condition = true
  ) => {
    if (!condition) return null;

    const IconComponent = icon;

    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative text-wrap h-auto py-2 text-base",
              isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
            )}
            onClick={onClick}
          >
            <IconComponent className="h-5 w-5" />
            {showBadge !== undefined && showBadge > 0 && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 ml-auto px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                {showBadge}
              </span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">{t(labelKey)}</TooltipContent>
      </Tooltip>
    );
  };

  // Inner content of the sidebar, without layout or background styling
  const sidebarInnerContent = (
    <>
      <div className="flex flex-col items-center gap-4 mt-4">
        <Sparkles className="h-7 w-7 text-primary" />
        <div className="space-y-2 w-full">
          {renderMenuItem(Home, "home", handleHomeClick, activeSection === 'home')}
          {isLoggedIn && renderMenuItem(LayoutDashboard, "dashboard", handleDashboardClick, showDashboardContent)}
          {renderMenuItem(HelpCircle, "help_instructions", handleHelpClick, activeSection === 'help')}
          
          {isAdmin && (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="default" // Make it stand out
                  className={cn(
                    "w-full justify-center relative text-wrap h-auto py-2 text-base",
                    "bg-primary text-primary-foreground hover:bg-primary/90", // Explicit primary styling
                    "mt-4" // Add some top margin to separate it
                  )}
                  onClick={handleAdminClick}
                  aria-label={t("admin_panel")}
                >
                  <ShieldCheck className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">{t("admin_panel")}</TooltipContent>
            </Tooltip>
          )}

          {isLoggedIn && renderMenuItem(LinkIcon, "referrals", () => { toast.info(t("referrals_coming_soon_toast")); if (isMobile) setIsSheetOpen(false); }, false)}
          {renderMenuItem(Settings, "settings", () => { toast.info(t("settings_coming_soon_toast")); if (isMobile) setIsSheetOpen(false); }, false)}
        </div>
      </div>

      <div className="mt-auto space-y-2 w-full">
        <LanguageSelector />
        {isLoggedIn ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-center hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-wrap h-auto py-2 text-sm"
                onClick={handleLogout}
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{`${t("logout")} (${userId})`}</TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-center hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-wrap h-auto py-2 text-sm"
                onClick={() => { onShowLoginRegister(); if (isMobile) setIsSheetOpen(false); }}
              >
                <User className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{t("login_register")}</TooltipContent>
          </Tooltip>
        )}
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="fixed top-4 left-4 z-50">
            <Menu className="h-6 w-6" />
            <span className="sr-only">{t("toggle_menu")}</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className={cn(
            "p-0 w-[280px] flex flex-col rounded-r-3xl bg-sidebar-background"
          )}
        >
          <div className="flex h-full flex-col justify-between text-sidebar-foreground p-4">
            {sidebarInnerContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      className={cn(
        "hidden lg:flex flex-col h-screen fixed left-0 top-0 z-40 transition-all duration-300 ease-in-out",
        "w-[80px] p-4 rounded-r-3xl bg-sidebar-background"
      )}
    >
      <div className="flex h-full flex-col justify-between text-sidebar-foreground">
        {sidebarInnerContent}
      </div>
    </div>
  );
};

export default Sidebar;