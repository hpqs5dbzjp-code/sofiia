import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useEffect, useState } from "react";
import { apiService } from "@/services/apiService";
import { toast } from "sonner";
import { emailService } from "@/services/emailService";

interface UserLog {
  id: string;
  timestamp: string;
  userId: string;
  action: string;
  details: string;
}

const AdminPage = () => {
  const [adminData, setAdminData] = useState({
    activeUsers: 0,
    totalConversions: 0,
    totalProfits: 0,
  });
  const [userLogs, setUserLogs] = useState<UserLog[]>([]);

  useEffect(() => {
    const fetchAdminData = async () => {
      toast.loading("Loading admin data...");
      const result = await apiService.getAdminData();
      toast.dismiss();

      if (result.success && result.data) {
        setAdminData(result.data);
        setUserLogs(result.data.logs || []); // Assuming logs come with admin data
      } else {
        toast.error(result.error || "Failed to load admin data.");
      }
    };

    fetchAdminData();
  }, []);

  const handlePayout = async (type: 'manual' | 'automatic') => {
    toast.loading(`Triggering ${type} payout...`);
    const result = await apiService.triggerPayout(type);
    toast.dismiss();

    if (result.success) {
      toast.success(`${type} payout triggered successfully!`);
      // Optionally, trigger email notification for a specific admin or all users
      emailService.triggerPayoutNotificationEmail("admin-id", adminData.totalProfits); // Example
    } else {
      toast.error(result.error || `Failed to trigger ${type} payout.`);
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <span className="text-muted-foreground">👥</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{adminData.activeUsers}</div>
            <p className="text-xs text-muted-foreground">
              Currently active on platform
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversions</CardTitle>
            <span className="text-muted-foreground">📈</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{adminData.totalConversions}</div>
            <p className="text-xs text-muted-foreground">
              Successful referrals/sales
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Platform Profits</CardTitle>
            <span className="text-muted-foreground">💲</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${adminData.totalProfits.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Overall earnings
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Payout Management</CardTitle>
        </CardHeader>
        <CardContent className="flex space-x-4">
          <Button onClick={() => handlePayout('manual')}>Trigger Manual Payout</Button>
          <Button onClick={() => handlePayout('automatic')} variant="secondary">Trigger Automatic Payout</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>User Action Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {userLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{log.userId}</TableCell>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>{log.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-center text-muted-foreground">No user logs available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPage;