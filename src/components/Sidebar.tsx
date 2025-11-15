"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, LayoutDashboard, HelpCircle, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

interface SidebarProps {
  onToggleDashboard: (show: boolean) => void;
  showDashboardContent: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ onToggleDashboard, showDashboardContent }) => {
  const { isLoggedIn, logout } = useAuth();
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    onToggleDashboard(false); // Hide dashboard on logout
    if (isMobile) setIsOpen(false); // Close sidebar on mobile after logout
  };

  const handleDashboardClick = () => {
    onToggleDashboard(!showDashboardContent);
    if (isMobile) setIsOpen(false); // Close sidebar on mobile after clicking
  };

  const handleHelpClick = () => {
    // This could trigger a modal or navigate to a help page
    // For now, we'll just close the sidebar if on mobile
    if (isMobile) setIsOpen(false);
    // You might want to add a toast or specific action here
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground p-4 shadow-lg">
      <div className="space-y-2">
        <h2 className="text-xl font-bold mb-4 text-sidebar-primary-foreground">SofiIA Menu</h2>
        {isLoggedIn && (
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              showDashboardContent && "bg-sidebar-accent text-sidebar-accent-foreground"
            )}
            onClick={handleDashboardClick}
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
        )}
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          onClick={handleHelpClick}
        >
          <HelpCircle className="mr-2 h-4 w-4" />
          Help & Instructions
        </Button>
        {/* Add more menu items here */}
      </div>
      {isLoggedIn && (
        <Button
          variant="ghost"
          className="w-full justify-start text-red-500 hover:bg-red-100 dark:hover:bg-red-900"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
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
    <div className="hidden lg:flex flex-col h-screen w-[250px] fixed left-0 top-0 z-40">
      {sidebarContent}
    </div>
  );
};

export default Sidebar;