"use client";

import React, { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AdminAnalyticsContent from '@/components/AdminAnalyticsContent';
import AIChat from '@/components/AIChat';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminAnalyticsPage: React.FC = () => {
  const { isAdmin, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isLoggedIn) {
      toast.error(t("admin_login_required_toast"));
      navigate('/');
    } else if (!isAdmin) {
      toast.error(t("admin_access_denied_toast"));
      navigate('/');
    }
  }, [isLoggedIn, isAdmin, navigate, t]);

  // Placeholder for AI chat commands, if admin chat needs specific commands
  const handleAIChatCommand = (command: 'showDashboard' | 'purchase' | 'help') => {
    // Admin chat might have different commands or handle them differently
    console.log("Admin AI Chat Command:", command);
    toast.info(`Admin AI Chat received command: ${command}`);
  };

  if (!isLoggedIn || !isAdmin) {
    return null; // Or a loading spinner, or a simple message
  }

  return (
    <div className={cn(
      "flex flex-col min-h-screen bg-background text-foreground",
      isMobile ? "p-4" : "p-8"
    )}>
      <h1 className="text-3xl font-bold mb-6 text-foreground">{t("admin_analytics_page_title")}</h1>

      <div className={cn(
        "grid gap-8",
        isMobile ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-3"
      )}>
        {/* Main AI Chat Assistant */}
        <div className={cn(
          "flex flex-col rounded-3xl bg-card", // Removed shadow-lg
          isMobile ? "col-span-1 h-[50vh]" : "lg:col-span-2 h-[80vh]"
        )}>
          <div className="p-4 border-b border-border">
            <h2 className="text-xl font-semibold text-foreground">{t("ai_chat_assistant")}</h2>
            <p className="text-sm text-muted-foreground">{t("admin_ai_chat_description")}</p>
          </div>
          <div className="flex-1 p-4">
            <AIChat onCommandRecognized={handleAIChatCommand} />
          </div>
        </div>

        {/* Analytics and Controls */}
        <div className={cn(
          "flex flex-col gap-8",
          isMobile ? "col-span-1" : "lg:col-span-1"
        )}>
          <AdminAnalyticsContent />
          {/* Placeholder for AI Agents or other admin-specific widgets */}
          <Card className="bg-card text-card-foreground rounded-lg"> {/* Removed shadow-lg */}
            <CardHeader>
              <CardTitle className="text-foreground">{t("connected_ai_agents")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>{t("ai_agent_status", { agentName: "Product Recommender", status: "Active" })}</li>
                <li>{t("ai_agent_status", { agentName: "Customer Support Bot", status: "Active" })}</li>
                <li>{t("ai_agent_status", { agentName: "Financial Analyst", status: "Offline" })}</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;