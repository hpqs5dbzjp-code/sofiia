"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { useTranslation } from "react-i18next";
import { RefreshCcw, PauseCircle, PlayCircle, DollarSign, Users, Percent, ClipboardList, Search, MessageSquare, Ban, CheckCircle, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface AdminData {
  activeUsers: number;
  referralConversionRate: number;
  totalUserProfit: number;
  platformProfit: number;
  userRoles: { id: string; email: string; role: string }[];
  logs: { id: string; timestamp: string; user: string; action: string; details?: string }[];
}

interface UserProfile {
  id: string;
  email: string;
  role: string;
  created_at: string;
  is_active: boolean;
  referral_links_count: number;
  deals_count: number;
  total_profit: number;
}

const AdminAnalyticsContent: React.FC = () => {
  const { t } = useTranslation();
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [campaignPaused, setCampaignPaused] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<string>('');
  const [selectedUserForPayout, setSelectedUserForPayout] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterRole, setFilterRole] = useState<string>('all');

  const fetchAdminData = async () => {
    setLoading(true);
    const result = await apiService.getAdminData();
    if (result.success && result.data) {
      setAdminData(result.data);
    } else {
      toast.error(result.error || t("admin_data_load_fail_toast"));
    }

    // Fetch user profiles with joined auth.users data
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select(`
        id,
        role,
        is_active,
        referral_links_count,
        deals_count,
        total_profit,
        auth_users:auth.users(email, created_at)
      `);

    if (profilesError) {
      console.error("Error fetching user profiles:", profilesError);
      toast.error(t("failed_to_load_users_toast"));
    } else if (profilesData) {
      const formattedUsers: UserProfile[] = profilesData.map((profile: any) => ({
        id: profile.id,
        email: profile.auth_users?.email || 'N/A',
        role: profile.role,
        created_at: profile.auth_users?.created_at || 'N/A',
        is_active: profile.is_active,
        referral_links_count: profile.referral_links_count,
        deals_count: profile.deals_count,
        total_profit: profile.total_profit,
      }));
      setUsers(formattedUsers);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAdminData();

    // Real-time listener for profiles table
    const channel = supabase
      .channel('public:profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
        console.log('Change received!', payload);
        fetchAdminData(); // Re-fetch all data on any change to profiles
      })
      .subscribe((status, err) => {
        if (status === 'CHANNEL_ERROR') {
          console.error('Supabase Realtime Channel Error:', err);
          toast.error(t("supabase_realtime_error_toast"));
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleTriggerPayout = async (type: 'manual' | 'automatic') => {
    if (type === 'manual' && (!selectedUserForPayout || !payoutAmount)) {
      toast.error(t("payout_details_missing_toast"));
      return;
    }
    toast.loading(t("triggering_payout_toast"));
    const result = await apiService.triggerPayout(type, selectedUserForPayout, parseFloat(payoutAmount));
    toast.dismiss();
    if (result.success) {
      toast.success(t("payout_success_toast"));
      fetchAdminData(); // Refresh data after payout
    } else {
      toast.error(result.error || t("payout_fail_toast"));
    }
  };

  const handleToggleCampaign = () => {
    setCampaignPaused((prev) => !prev);
    toast.info(campaignPaused ? t("campaign_resumed_toast") : t("campaign_paused_toast"));
    // In a real app, this would trigger a backend update
  };

  const handleBlockActivateUser = async (userId: string, isActive: boolean) => {
    toast.loading(isActive ? t("activating_user_toast") : t("blocking_user_toast"));
    const { error } = await supabase
      .from('profiles')
      .update({ is_active: isActive })
      .eq('id', userId);

    toast.dismiss();
    if (error) {
      console.error("Error updating user activity status:", error);
      toast.error(t("failed_to_update_user_status_toast"));
    } else {
      toast.success(isActive ? t("user_activated_toast") : t("user_blocked_toast"));
      // Data will be re-fetched by the real-time listener
    }
  };

  const handleSendMessage = (userEmail: string) => {
    toast.info(t("sending_message_to_user_toast", { email: userEmail }));
    // Implement actual message sending logic here (e.g., open a chat modal, navigate to messaging page)
  };

  const handleViewStatistics = (_userId: string, userEmail: string) => {
    toast.info(t("viewing_user_stats_toast", { email: userEmail }));
    // Implement actual navigation to user-specific statistics page
  };

  const filteredUsers = users.filter(user => {
    const matchesSearchTerm = user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearchTerm && matchesRole;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[30vh] text-foreground">
        <RefreshCcw className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3">{t("loading_admin_data")}</span>
      </div>
    );
  }

  if (!adminData) {
    return (
      <div className="flex items-center justify-center min-h-[30vh] text-destructive">
        <span className="ml-3">{t("admin_data_unavailable_toast")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Data Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card text-card-foreground rounded-lg border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("total_active_users")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{adminData.activeUsers}</div>
          </CardContent>
        </Card>
        <Card className="bg-card text-card-foreground rounded-lg border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("referral_conversion_rate")}</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{(adminData.referralConversionRate * 100).toFixed(2)}%</div>
          </CardContent>
        </Card>
        <Card className="bg-card text-card-foreground rounded-lg border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("total_user_profit")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">${adminData.totalUserProfit.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card className="bg-card text-card-foreground rounded-lg border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("total_platform_profit")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">${adminData.platformProfit.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* User Management */}
      <Card className="bg-card text-card-foreground rounded-lg border-none">
        <CardHeader>
          <CardTitle className="text-foreground">{t("manage_users")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("search_by_email")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-input text-foreground border-none"
              />
            </div>
            <Select onValueChange={setFilterRole} value={filterRole}>
              <SelectTrigger className="w-full sm:w-[180px] bg-input text-foreground border-none">
                <SelectValue placeholder={t("filter_by_role")} />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-none">
                <SelectItem value="all">{t("all_roles")}</SelectItem>
                <SelectItem value="admin">{t("admin_role")}</SelectItem>
                <SelectItem value="referral">{t("referral_role")}</SelectItem>
                <SelectItem value="owner">{t("owner_role")}</SelectItem>
                <SelectItem value="buyer">{t("buyer_role")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-secondary">
                  <TableRow>
                    <TableHead className="text-secondary-foreground">{t("email")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("role")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("registration_date")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("activity_status")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("referral_links")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("deals")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("profit")}</TableHead>
                    <TableHead className="text-secondary-foreground text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="hover:bg-accent">
                      <TableCell className="font-medium text-foreground">{user.email}</TableCell>
                      <TableCell className="text-foreground capitalize">{user.role}</TableCell>
                      <TableCell className="text-muted-foreground">{new Date(user.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          user.is_active ? "bg-success-background text-success-foreground" : "bg-destructive/20 text-destructive"
                        }`}>
                          {user.is_active ? t("active") : t("blocked")}
                        </span>
                      </TableCell>
                      <TableCell className="text-foreground">{user.referral_links_count}</TableCell>
                      <TableCell className="text-foreground">{user.deals_count}</TableCell>
                      <TableCell className="text-foreground">${user.total_profit.toFixed(2)}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Tooltip delayDuration={0}>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleSendMessage(user.email)} aria-label={t("send_message")}>
                              <MessageSquare className="h-4 w-4 text-primary" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">{t("send_message")}</TooltipContent>
                        </Tooltip>
                        <Tooltip delayDuration={0}>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleBlockActivateUser(user.id, !user.is_active)} aria-label={user.is_active ? t("block_account") : t("activate_account")}>
                              {user.is_active ? <Ban className="h-4 w-4 text-destructive" /> : <CheckCircle className="h-4 w-4 text-success-default" />}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">{user.is_active ? t("block_account") : t("activate_account")}</TooltipContent>
                        </Tooltip>
                        <Tooltip delayDuration={0}>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleViewStatistics(user.id, user.email)} aria-label={t("view_statistics")}>
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">{t("view_statistics")}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground">{t("no_users_found")}</p>
          )}
        </CardContent>
      </Card>

      {/* Payout Management */}
      <Card className="bg-card text-card-foreground rounded-lg border-none">
        <CardHeader>
          <CardTitle className="text-foreground">{t("payout_management")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="payout-user" className="text-sm font-medium text-foreground">{t("select_user_for_payout")}</label>
            <Select onValueChange={setSelectedUserForPayout} value={selectedUserForPayout}>
              <SelectTrigger id="payout-user" className="bg-input text-foreground border-none">
                <SelectValue placeholder={t("select_user")} />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-none">
                {users.map(user => (
                  <SelectItem key={user.id} value={user.id}>{user.email} ({user.role})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="payout-amount" className="text-sm font-medium text-foreground">{t("payout_amount")}</label>
            <Input
              id="payout-amount"
              type="number"
              placeholder="100.00"
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              className="bg-input text-foreground border-none"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleTriggerPayout('manual')} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md">
              <DollarSign className="h-4 w-4 mr-2" /> {t("manual_payout")}
            </Button>
            <Button onClick={() => handleTriggerPayout('automatic')} variant="secondary" className="flex-1 bg-secondary hover:bg-accent text-secondary-foreground rounded-md">
              <DollarSign className="h-4 w-4 mr-2" /> {t("automatic_payout")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card text-card-foreground rounded-lg border-none">
        <CardHeader>
          <CardTitle className="text-foreground">{t("campaign_management")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            {campaignPaused ? t("campaign_status_paused") : t("campaign_status_active")}
          </p>
          <Button onClick={handleToggleCampaign} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-md">
            {campaignPaused ? (
              <>
                <PlayCircle className="h-4 w-4 mr-2" /> {t("resume_campaign")}
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4 mr-2" /> {t("pause_campaign")}
              </>
            )}
          </Button>
          <Button variant="outline" className="w-full border-none bg-secondary hover:bg-accent text-secondary-foreground rounded-md">
            <ClipboardList className="h-4 w-4 mr-2" /> {t("manage_user_roles")}
          </Button>
        </CardContent>
      </Card>

      {/* Logs */}
      <Card className="bg-card text-card-foreground rounded-lg border-none">
        <CardHeader>
          <CardTitle className="text-foreground">{t("activity_logs")}</CardTitle>
        </CardHeader>
        <CardContent>
          {adminData.logs.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-secondary">
                  <TableRow>
                    <TableHead className="text-secondary-foreground">{t("timestamp")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("user")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("action")}</TableHead>
                    <TableHead className="text-secondary-foreground">{t("details")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adminData.logs.map((log) => (
                    <TableRow key={log.id} className="hover:bg-accent">
                      <TableCell className="font-medium text-foreground">{new Date(log.timestamp).toLocaleString()}</TableCell>
                      <TableCell className="text-foreground">{log.user}</TableCell>
                      <TableCell className="text-foreground">{log.action}</TableCell>
                      <TableCell className="text-muted-foreground">{log.details || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground">{t("no_logs_yet")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalyticsContent;