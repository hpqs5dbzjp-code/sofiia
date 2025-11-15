"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";
import { activityCalculator } from "@/utils/activityCalculator";
import { bonusCalculator } from "@/utils/bonusCalculator";
import { toast } from "sonner";
import { emailService } from "@/services/emailService";
import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next"; // Import useTranslation

interface Transaction {
  id: string;
  productService: string;
  referralCommission: number;
  profit: number;
  status: string;
}

const DashboardPage = () => {
  const { userId, isLoggedIn } = useAuth();
  const { t } = useTranslation(); // Initialize useTranslation
  const [dashboardData, setDashboardData] = useState({
    referralLinks: 0,
    transactionsCount: 0,
    currentProfit: 0,
    weeklyActions: 0,
    totalPossibleActions: 100,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activityPercentage, setActivityPercentage] = useState(0);

  useEffect(() => {
    if (!isLoggedIn || !userId) {
      setDashboardData({
        referralLinks: 0,
        transactionsCount: 0,
        currentProfit: 0,
        weeklyActions: 0,
        totalPossibleActions: 100,
      });
      setTransactions([]);
      setActivityPercentage(0);
      return;
    }

    const fetchDashboardData = async () => {
      toast.loading(t("loading_dashboard_data"));
      const result = await apiService.getDashboardData();
      toast.dismiss();

      if (result.success && result.data) {
        setDashboardData(result.data);
        const calculatedActivity = activityCalculator(result.data.weeklyActions, result.data.totalPossibleActions);
        setActivityPercentage(calculatedActivity);
        if (calculatedActivity >= 100) {
          emailService.triggerActivityBonusEmail(userId);
          toast.info(t("activity_bonus_toast", { bonusAmount: bonusCalculator(50, calculatedActivity) }));
        }
      } else {
        toast.error(result.error || t("failed_to_load_dashboard_data"));
      }
    };

    const fetchTransactions = async () => {
      const result = await apiService.getTransactions();
      if (result.success && result.data) {
        setTransactions(result.data);
      } else {
        toast.error(result.error || t("failed_to_load_transactions"));
      }
    };

    fetchDashboardData();
    fetchTransactions();
  }, [isLoggedIn, userId, t]);

  const videoInstructionsLink = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

  if (!isLoggedIn) {
    return (
      <Card className="w-full p-6 text-center">
        <CardTitle className="mb-4">{t("dashboard_access")}</CardTitle>
        <CardContent>
          <p className="text-muted-foreground">{t("dashboard_login_prompt")}</p>
          <Button asChild className="mt-4">
            <Link to="/register">{t("register_now")}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">{t("dashboard")}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("referral_links")}</CardTitle>
            <span className="text-muted-foreground">🔗</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.referralLinks}</div>
            <p className="text-xs text-muted-foreground">
              {t("total_links_created")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("transactions")}</CardTitle>
            <span className="text-muted-foreground">💸</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.transactionsCount}</div>
            <p className="text-xs text-muted-foreground">
              {t("completed_transactions")}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("current_profit")}</CardTitle>
            <span className="text-muted-foreground">💰</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${dashboardData.currentProfit.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {t("your_earnings_so_far")}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>{t("weekly_activity")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Progress value={activityPercentage} className="w-full" />
            <span className="text-sm font-medium">{activityPercentage}%</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {activityPercentage === 100
              ? t("activity_100_percent_message")
              : t("activity_progress_message", { percentage: activityPercentage })}
          </p>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>{t("transactions_history")}</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("product_service")}</TableHead>
                    <TableHead>{t("referral_commission")}</TableHead>
                    <TableHead>{t("profit")}</TableHead>
                    <TableHead>{t("status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">{transaction.productService}</TableCell>
                      <TableCell>${transaction.referralCommission.toFixed(2)}</TableCell>
                      <TableCell>${transaction.profit.toFixed(2)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          transaction.status === "Completed" ? "bg-green-100 text-green-800" :
                          transaction.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                          "bg-gray-100 text-gray-800"
                        }`}>
                          {transaction.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground">{t("no_transactions_yet")}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("video_instructions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            {t("video_instructions_description")}
          </p>
          <Button asChild>
            <a href={videoInstructionsLink} target="_blank" rel="noopener noreferrer">
              {t("watch_video")}
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;