"use client";

import React, { useState } from "react";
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
  ShoppingCart,
  User,
  ChevronLeft,
  ChevronRight,
  Link as LinkIcon,
  Settings,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { toast } from "sonner";
import LanguageSelector from "./LanguageSelector";
import TypingEffect from './TypingEffect'; // Import the new component

interface SidebarProps {
  onToggleDashboard: (show: boolean) => void;
  showDashboardContent: boolean;
  onShowLoginRegister: () => void;
  onShowHelp: () => void;
  onShowCart: () => void;
  activeSection: 'chat' | 'dashboard' | 'cart' | 'help' | 'home';
  onSetActiveSection: (section: 'chat' | 'dashboard' | 'cart' | 'help' | 'home') => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  onToggleDashboard,
  showDashboardContent,
  onShowLoginRegister,
  onShowHelp,
  onShowCart,
  activeSection,
  onSetActiveSection,
  isCollapsed,
  toggleCollapse,
}) => {
  const { isLoggedIn, logout, userId } = useAuth();
  const { cartItemCount } = useCart();
  const isMobile = useIsMobile();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const { t } = useTranslation();

  // State to trigger typing animation reset
  const [typingTrigger, setTypingTrigger] = useState(0);

  // Effect to trigger typing animation when sidebar opens
  React.useEffect(() => {
    if (!isCollapsed || isSheetOpen) { // Sidebar is open (either not collapsed or sheet is open)
      setTypingTrigger(prev => prev + 1);
    }
  }, [isCollapsed, isSheetOpen]); // Depend on sidebar collapse state and sheet open state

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

  const handleCartClick = () => {
    onToggleDashboard(false);
    onShowCart();
    onSetActiveSection('cart');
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

    const buttonContent = (
      <>
        <IconComponent className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
        {!isCollapsed && t(labelKey)}
        {showBadge !== undefined && showBadge > 0 && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2 ml-auto px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
            {showBadge}
          </span>
        )}
      </>
    );

    if (isCollapsed) {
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
    } else {
      return (
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative text-wrap h-auto py-2",
            isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
          )}
          onClick={onClick}
        >
          {buttonContent}
        </Button>
      );
    }
  };

  const sidebarContent = (
    <div className={cn(
      "flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground p-4 shadow-lg transition-all duration-300 ease-in-out",
      isCollapsed ? "w-[60px] items-center" : "w-full"
    )}>
      {/* Toggle button - moved to top */}
      <div className={cn("flex items-center pt-2", isCollapsed ? "justify-center" : "justify-end")}>
        {!isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            <span className="sr-only">{t("toggle_menu")}</span>
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {/* SofiIA Title and Description */}
        {!isCollapsed && (
          <div className="flex flex-col items-start mb-4 pl-2"> {/* Added mb-4 for spacing below title/description */}
            <h2 className="text-4xl font-extrabold text-foreground text-left">SofiIA</h2>
            <p className="text-sm text-muted-foreground text-left mt-1">
              <TypingEffect text={t("marketplace_description")} speed={70} trigger={typingTrigger} />
            </p>
          </div>
        )}
        
        {renderMenuItem(Home, "home", handleHomeClick, activeSection === 'home')}
        {isLoggedIn && renderMenuItem(LayoutDashboard, "dashboard", handleDashboardClick, showDashboardContent)}
        {renderMenuItem(ShoppingCart, "cart", handleCartClick, activeSection === 'cart', cartItemCount)}
        {renderMenuItem(HelpCircle, "help_instructions", handleHelpClick, activeSection === 'help')}

        {/* Optional/Future Menu Items */}
        {isLoggedIn && renderMenuItem(LinkIcon, "referrals", () => { toast.info(t("referrals_coming_soon_toast")); if (isMobile) setIsSheetOpen(false); }, false)}
        {renderMenuItem(Settings, "settings", () => { toast.info(t("settings_coming_soon_toast")); if (isMobile) setIsSheetOpen(false); }, false)}
      </div>

      <div className="mt-auto space-y-2">
        <LanguageSelector isCollapsed={isCollapsed} />
        {isLoggedIn ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-wrap h-auto py-2",
                  isCollapsed && "justify-center"
                )}
                onClick={handleLogout}
              >
                <LogOut className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                {!isCollapsed && `${t("logout")} (${userId})`}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">{`${t("logout")} (${userId})`}</TooltipContent>}
          </Tooltip>
        ) : (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-wrap h-auto py-2",
                  isCollapsed && "justify-center"
                )}
                onClick={() => { onShowLoginRegister(); if (isMobile) setIsSheetOpen(false); }}
              >
                <User className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                {!isCollapsed && t("login_register")}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">{t("login_register")}</TooltipContent>}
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
      isCollapsed ? "w-[60px]" : "w-[var(--sidebar-width)]"
    )}>
      {sidebarContent}
    </div>
  );
};

export default Sidebar;