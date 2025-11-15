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
import { RefreshCcw, PauseCircle, PlayCircle, DollarSign, Users, Percent, ClipboardList } from 'lucide-react';

interface AdminData {
  activeUsers: number;
  referralConversionRate: number;
  totalUserProfit: number;
  platformProfit: number;
  userRoles: { id: string; email: string; role: string }[];
  logs: { id: string; timestamp: string; user: string; action: string; details?: string }[];
}

const AdminPanel: React.FC = () => {
  const { t } = useTranslation();
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [campaignPaused, setCampaignPaused] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<string>('');
  const [selectedUserForPayout, setSelectedUserForPayout] = useState<string>('');

  const fetchAdminData = async () => {
    setLoading(true);
    const result = await apiService.getAdminData();
    if (result.success && result.data) {
      setAdminData(result.data);
      toast.success(t("admin_data_loaded_toast"));
    } else {
      toast.error(result.error || t("admin_data_load_fail_toast"));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAdminData();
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
      // In a real app, you'd refresh data or update state here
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-foreground">
        <RefreshCcw className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3">{t("loading_admin_data")}</span>
      </div>
    );
  }

  if (!adminData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-destructive">
        <span className="ml-3">{t("admin_data_unavailable_toast")}</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6 text-foreground">{t("admin_panel_title")}</h1>

      {/* Data Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-card text-card-foreground rounded-lg shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("total_active_users")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{adminData.activeUsers}</div>
          </CardContent>
        </Card>
        <Card className="bg-card text-card-foreground rounded-lg shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("referral_conversion_rate")}</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{(adminData.referralConversionRate * 100).toFixed(2)}%</div>
          </CardContent>
        </Card>
        <Card className="bg-card text-card-foreground rounded-lg shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("total_user_profit")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">${adminData.totalUserProfit.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card className="bg-card text-card-foreground rounded-lg shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">{t("total_platform_profit")}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">${adminData.platformProfit.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Control Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="bg-card text-card-foreground rounded-lg shadow-lg">
          <CardHeader>
            <CardTitle className="text-foreground">{t("payout_management")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="payout-user" className="text-sm font-medium text-foreground">{t("select_user_for_payout")}</label>
              <Select onValueChange={setSelectedUserForPayout} value={selectedUserForPayout}>
                <SelectTrigger id="payout-user" className="bg-input text-foreground border-border">
                  <SelectValue placeholder={t("select_user")} />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground border-border">
                  {adminData.userRoles.map(user => (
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
                className="bg-input text-foreground border-border"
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

        <Card className="bg-card text-card-foreground rounded-lg shadow-lg">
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
            <Button variant="outline" className="w-full border-border bg-secondary hover:bg-accent text-secondary-foreground rounded-md">
              <ClipboardList className="h-4 w-4 mr-2" /> {t("manage_user_roles")}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Logs */}
      <Card className="mb-8 bg-card text-card-foreground rounded-lg shadow-lg">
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
                    <TableRow key={log.id} className="border-border hover:bg-accent">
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

export default AdminPanel;