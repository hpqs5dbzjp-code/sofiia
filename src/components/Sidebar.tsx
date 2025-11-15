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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { toast } from "sonner";
import LanguageSelector from "./LanguageSelector";

interface SidebarProps {
  onToggleDashboard: (show: boolean) => void;
  showDashboardContent: boolean;
  onShowLoginRegister: () => void;
  onShowHelp: () => void;
  // Removed onShowCart as it's no longer used in Sidebar
  activeSection: 'chat' | 'dashboard' | 'cart' | 'help' | 'home';
  onSetActiveSection: (section: 'chat' | 'dashboard' | 'cart' | 'help' | 'home') => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  onToggleDashboard,
  showDashboardContent,
  onShowLoginRegister,
  onShowHelp,
  // Removed onShowCart from destructuring
  activeSection,
  onSetActiveSection,
}) => {
  const { isLoggedIn, logout, userId } = useAuth();
  const {  } = useCart();
  const isMobile = useIsMobile();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const { t } = useTranslation();

  const handleLogout = () => {
    logout();
    onToggleDashboard(false);
    onSetActiveSection('home');
    if (isMobile) setIsSheetOpen(false);
  };

  const handleDashboardClick = () => {
    onToggleDashboard(true);
    onSetActiveSection('dashboard');
    if (isMobile) setIsSheetOpen(false);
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
              "w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative text-wrap h-auto py-2",
              isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
            )}
            onClick={onClick}
          >
            <IconComponent className="h-4 w-4" />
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

  const sidebarContent = (
    <div className={cn(
      "flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground p-4 shadow-lg transition-all duration-300 ease-in-out",
      "w-[60px] items-center" // Always collapsed
    )}>
      {/* No toggle button */}
      <div className="space-y-2 mt-4"> {/* Adjusted margin-top for icons */}
        {renderMenuItem(Home, "home", handleHomeClick, activeSection === 'home')}
        {isLoggedIn && renderMenuItem(LayoutDashboard, "dashboard", handleDashboardClick, showDashboardContent)}
        {/* Cart button is now a floating button, removed from sidebar */}
        {renderMenuItem(HelpCircle, "help_instructions", handleHelpClick, activeSection === 'help')}

        {/* Optional/Future Menu Items */}
        {isLoggedIn && renderMenuItem(LinkIcon, "referrals", () => { toast.info(t("referrals_coming_soon_toast")); if (isMobile) setIsSheetOpen(false); }, false)}
        {renderMenuItem(Settings, "settings", () => { toast.info(t("settings_coming_soon_toast")); if (isMobile) setIsSheetOpen(false); }, false)}
      </div>

      <div className="mt-auto space-y-2">
        <LanguageSelector />
        {isLoggedIn ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-wrap h-auto py-2"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{`${t("logout")} (${userId})`}</TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-wrap h-auto py-2"
                onClick={() => { onShowLoginRegister(); if (isMobile) setIsSheetOpen(false); }}
              >
                <User className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{t("login_register")}</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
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
        <SheetContent side="left" className="p-0 w-[280px]">
          {sidebarContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className={cn(
      "hidden lg:flex flex-col h-screen fixed left-0 top-0 z-40 transition-all duration-300 ease-in-out",
      "w-[60px]" // Always fixed width
    )}>
      {sidebarContent}
    </div>
  );
};

export default Sidebar;