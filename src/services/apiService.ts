import { toast } from "sonner";

const BASE_URL = "http://localhost:5000";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Something went wrong" }));
    toast.error(errorData.message || "An unexpected error occurred.");
    return { success: false, error: errorData.message || "An unexpected error occurred." };
  }
  const data = await response.json();
  return { success: true, data };
};

export const apiService = {
  register: async (userData: any): Promise<ApiResponse<any>> => {
    const response = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  getDashboardData: async (): Promise<ApiResponse<any>> => {
    const response = await fetch(`${BASE_URL}/dashboard`);
    return handleResponse(response);
  },

  getTransactions: async (): Promise<ApiResponse<any>> => {
    const response = await fetch(`${BASE_URL}/transactions`);
    return handleResponse(response);
  },

  getAdminData: async (): Promise<ApiResponse<any>> => {
    const response = await fetch(`${BASE_URL}/admin`);
    return handleResponse(response);
  },

  triggerPayout: async (type: 'manual' | 'automatic'): Promise<ApiResponse<any>> => {
    const response = await fetch(`${BASE_URL}/payout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    return handleResponse(response);
  },

  // Placeholder for other API calls related to referral links, etc.
  generateReferralLink: async (userId: string): Promise<ApiResponse<{ referralLink: string }>> => {
    const response = await fetch(`${BASE_URL}/referral/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    return handleResponse(response);
  },
};