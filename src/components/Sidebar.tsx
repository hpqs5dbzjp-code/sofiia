"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Menu,
  LayoutDashboard,
  HelpCircle,
  LogOut,
  Home,
  MessageSquare,
  ShoppingCart,
  User,
  ChevronLeft,
  ChevronRight,
  Link as LinkIcon, // Renamed to avoid conflict with react-router-dom Link
  Settings,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { toast } from "sonner"; // Import toast

interface SidebarProps {
  onToggleDashboard: (show: boolean) => void;
  showDashboardContent: boolean;
  onShowLoginRegister: () => void;
  onShowHelp: () => void;
  onShowCart: () => void;
  onScrollToChat: () => void;
  activeSection: 'chat' | 'dashboard' | 'cart' | 'help' | 'home';
  onSetActiveSection: (section: 'chat' | 'dashboard' | 'cart' | 'help' | 'home') => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  onToggleDashboard,
  showDashboardContent, // This prop is now explicitly used below
  onShowLoginRegister,
  onShowHelp,
  onShowCart,
  onScrollToChat,
  activeSection,
  onSetActiveSection,
}) => {
  const { isLoggedIn, logout, userId } = useAuth();
  const { cartItemCount } = useCart();
  const isMobile = useIsMobile();
  const [isSheetOpen, setIsSheetOpen] = useState(false); // For mobile sheet
  const [isCollapsed, setIsCollapsed] = useState(false); // For desktop collapse

  const handleLogout = () => {
    logout();
    onToggleDashboard(false); // Hide dashboard on logout
    onSetActiveSection('home'); // Reset active section
    if (isMobile) setIsSheetOpen(false);
  };

  const handleDashboardClick = () => {
    onToggleDashboard(true); // Always show dashboard when clicked from sidebar
    onSetActiveSection('dashboard');
    if (isMobile) setIsSheetOpen(false);
  };

  const handleAIChatClick = () => {
    onToggleDashboard(false); // Hide dashboard when going to chat
    onScrollToChat();
    onSetActiveSection('chat');
    if (isMobile) setIsSheetOpen(false);
  };

  const handleCartClick = () => {
    onToggleDashboard(false); // Hide dashboard when going to cart
    onShowCart();
    onSetActiveSection('cart');
    if (isMobile) setIsSheetOpen(false);
  };

  const handleHelpClick = () => {
    onToggleDashboard(false); // Hide dashboard when going to help
    onShowHelp();
    onSetActiveSection('help');
    if (isMobile) setIsSheetOpen(false);
  };

  const handleHomeClick = () => {
    onToggleDashboard(false); // Hide dashboard when going home
    onSetActiveSection('home');
    if (isMobile) setIsSheetOpen(false);
  };

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const renderMenuItem = (
    icon: React.ElementType,
    label: string,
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
              "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative",
              isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
              isCollapsed && "justify-center"
            )}
            onClick={onClick}
          >
            <IconComponent className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
            {!isCollapsed && label}
            {showBadge !== undefined && showBadge > 0 && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 ml-auto px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                {showBadge}
              </span>
            )}
          </Button>
        </TooltipTrigger>
        {isCollapsed && <TooltipContent side="right">{label}</TooltipContent>}
      </Tooltip>
    );
  };

  const sidebarContent = (
    <div className={cn(
      "flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground p-4 shadow-lg transition-all duration-300 ease-in-out",
      isCollapsed ? "w-[60px] items-center" : "w-full"
    )}>
      <div className="space-y-2">
        <div className={cn("flex items-center mb-4", isCollapsed ? "justify-center" : "justify-between")}>
          {!isCollapsed && <h2 className="text-xl font-bold text-sidebar-primary-foreground">SofiIA</h2>}
          {!isMobile && ( // Only show collapse button on desktop
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleCollapse}
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              <span className="sr-only">{isCollapsed ? "Expand sidebar" : "Collapse sidebar"}</span>
            </Button>
          )}
        </div>

        {renderMenuItem(Home, "Home", handleHomeClick, activeSection === 'home')}
        {isLoggedIn && renderMenuItem(LayoutDashboard, "Dashboard", handleDashboardClick, showDashboardContent)} {/* Changed activeSection === 'dashboard' to showDashboardContent */}
        {renderMenuItem(MessageSquare, "AI Chat", handleAIChatClick, activeSection === 'chat')}
        {renderMenuItem(ShoppingCart, "Cart", handleCartClick, activeSection === 'cart', cartItemCount)}
        {renderMenuItem(HelpCircle, "Help & Instructions", handleHelpClick, activeSection === 'help')}

        {/* Optional/Future Menu Items */}
        {isLoggedIn && renderMenuItem(LinkIcon, "Referrals", () => { toast.info("Referrals feature coming soon!"); if (isMobile) setIsSheetOpen(false); }, false)}
        {renderMenuItem(Settings, "Settings", () => { toast.info("Settings feature coming soon!"); if (isMobile) setIsSheetOpen(false); }, false)}
      </div>

      <div className="mt-auto space-y-2">
        {isLoggedIn ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  isCollapsed && "justify-center"
                )}
                onClick={handleLogout}
              >
                <LogOut className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                {!isCollapsed && `Logout (${userId})`}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">{`Logout (${userId})`}</TooltipContent>}
          </Tooltip>
        ) : (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  isCollapsed && "justify-center"
                )}
                onClick={() => { onShowLoginRegister(); if (isMobile) setIsSheetOpen(false); }}
              >
                <User className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
                {!isCollapsed && "Login / Register"}
              </Button>
            </TooltipTrigger>
            {isCollapsed && <TooltipContent side="right">Login / Register</TooltipContent>}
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
            <span className="sr-only">Toggle menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-[250px]">
          {sidebarContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className={cn(
      "hidden lg:flex flex-col h-screen fixed left-0 top-0 z-40 transition-all duration-300 ease-in-out",
      isCollapsed ? "w-[60px]" : "w-[250px]"
    )}>
      {sidebarContent}
    </div>
  );
};

export default Sidebar;