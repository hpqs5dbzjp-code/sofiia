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
import { useAuth } from "@/context/AuthContext"; // Import useAuth
import { Link } from "react-router-dom"; // Import Link

interface Transaction {
  id: string;
  productService: string;
  referralCommission: number;
  profit: number;
  status: string;
}

const DashboardPage = () => {
  const { userId, isLoggedIn } = useAuth(); // Get userId and isLoggedIn from AuthContext
  const [dashboardData, setDashboardData] = useState({
    referralLinks: 0,
    transactionsCount: 0,
    currentProfit: 0,
    weeklyActions: 0,
    totalPossibleActions: 100, // Example value
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activityPercentage, setActivityPercentage] = useState(0);

  useEffect(() => {
    if (!isLoggedIn || !userId) {
      // If not logged in, or userId is null, do not fetch dashboard data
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
      toast.loading("Loading dashboard data...");
      const result = await apiService.getDashboardData(); // Assuming backend uses session/token for user context
      toast.dismiss();

      if (result.success && result.data) {
        setDashboardData(result.data);
        const calculatedActivity = activityCalculator(result.data.weeklyActions, result.data.totalPossibleActions);
        setActivityPercentage(calculatedActivity);
        if (calculatedActivity >= 100) {
          emailService.triggerActivityBonusEmail(userId);
          toast.info(`Congratulations! You achieved 100% activity and earned a bonus of $${bonusCalculator(50, calculatedActivity)}!`);
        }
      } else {
        toast.error(result.error || "Failed to load dashboard data.");
      }
    };

    const fetchTransactions = async () => {
      const result = await apiService.getTransactions(); // Assuming backend uses session/token for user context
      if (result.success && result.data) {
        setTransactions(result.data);
      } else {
        toast.error(result.error || "Failed to load transactions.");
      }
    };

    fetchDashboardData();
    fetchTransactions();
  }, [isLoggedIn, userId]); // Re-run effect when login status or userId changes

  const videoInstructionsLink = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // Example link

  if (!isLoggedIn) {
    return (
      <Card className="w-full p-6 text-center">
        <CardTitle className="mb-4">Dashboard Access</CardTitle>
        <CardContent>
          <p className="text-muted-foreground">Please log in or register to view your dashboard.</p>
          <Button asChild className="mt-4">
            <Link to="/register">Register Now</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Referral Links</CardTitle>
            <span className="text-muted-foreground">🔗</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.referralLinks}</div>
            <p className="text-xs text-muted-foreground">
              Total links created
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <span className="text-muted-foreground">💸</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.transactionsCount}</div>
            <p className="text-xs text-muted-foreground">
              Completed transactions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Profit</CardTitle>
            <span className="text-muted-foreground">💰</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${dashboardData.currentProfit.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Your earnings so far
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Weekly Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Progress value={activityPercentage} className="w-full" />
            <span className="text-sm font-medium">{activityPercentage}%</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {activityPercentage === 100
              ? "Fantastic! You've reached 100% activity this week. Keep up the great work!"
              : `Keep going! You're at ${activityPercentage}% activity this week. A little more effort can make a big difference!`}
          </p>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Transactions History</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product/Service</TableHead>
                    <TableHead>Referral Commission</TableHead>
                    <TableHead>Profit</TableHead>
                    <TableHead>Status</TableHead>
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
            <p className="text-center text-muted-foreground">No transactions yet.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Video Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Watch our detailed video instructions to maximize your earnings and understand the platform better.
          </p>
          <Button asChild>
            <a href={videoInstructionsLink} target="_blank" rel="noopener noreferrer">
              Watch Video
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;