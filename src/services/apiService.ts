import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client"; // Import Supabase client

// const BASE_URL = "http://localhost:5000"; // No longer needed for auth, keep for other API calls if needed

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// This function is now less critical for auth, as Supabase methods handle their own errors
// Keeping it for potential future non-Supabase API calls if BASE_URL is used.
const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Something went wrong parsing error" }));
    toast.error(errorData.message || "An unexpected error occurred.");
    return { success: false, error: errorData.message || "An unexpected error occurred." };
  }
  const data = await response.json();
  return { success: true, data };
};

// This function is now less critical for auth, as Supabase methods handle their own errors
// Keeping it for potential future non-Supabase API calls if BASE_URL is used.
const safeFetch = async <T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> => {
  try {
    const response = await fetch(url, options);
    return handleResponse(response);
  } catch (networkError: any) {
    console.error("Network error during fetch:", networkError);
    toast.error(`Network error: ${networkError.message || "Could not connect to server."}`);
    return { success: false, error: `Network error: ${networkError.message || "Could not connect to server."}` };
  }
};

export const apiService = {
  register: async (userData: any): Promise<ApiResponse<{ userId: string }>> => {
    const { email, password, role, first_name, last_name } = userData; // Extract role and names for meta_data
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role: role && role.length > 0 ? role[0] : 'buyer', // Store first selected role, default to 'buyer'
          first_name: first_name || null,
          last_name: last_name || null,
        },
      },
    });

    if (error) {
      console.error("Supabase registration error:", error);
      return { success: false, error: error.message };
    }

    // Check if a session was immediately created (e.g., if email confirmation is off)
    if (data.session) {
      return { success: true, data: { userId: data.user?.id || data.session.user.id } };
    } else if (data.user && !data.session) {
      // User created, but no session (likely email confirmation required)
      return { success: false, error: "Registration successful! Please check your email to confirm your account and log in." };
    } else {
      // Fallback for unexpected scenarios
      return { success: false, error: "Registration failed: No user data or session returned." };
    }
  },

  login: async (credentials: any): Promise<ApiResponse<{ userId: string }>> => {
    const { email, password } = credentials;
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Supabase login error:", error);
      return { success: false, error: error.message };
    }

    if (data.user) {
      return { success: true, data: { userId: data.user.id } };
    } else {
      return { success: false, error: "Login failed: No user data returned." };
    }
  },

  chatWithAI: async (message: string, language: string = 'en'): Promise<ApiResponse<{ response: string }>> => {
    // Assuming BASE_URL is still used for AI chat
    const BASE_URL = "http://localhost:5000";
    return safeFetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, language }), // Pass language to the AI backend
    });
  },

  getDashboardData: async (): Promise<ApiResponse<any>> => {
    // Assuming BASE_URL is still used for dashboard data
    const BASE_URL = "http://localhost:5000";
    return safeFetch(`${BASE_URL}/dashboard`);
  },

  getTransactions: async (): Promise<ApiResponse<any>> => {
    // Assuming BASE_URL is still used for transactions
    const BASE_URL = "http://localhost:5000";
    return safeFetch(`${BASE_URL}/transactions`);
  },

  getAdminData: async (): Promise<ApiResponse<any>> => {
    // Placeholder for fetching admin-specific data
    // In a real app, this would fetch from your backend/Supabase
    return {
      success: true,
      data: {
        activeUsers: 123,
        referralConversionRate: 0.15,
        totalUserProfit: 15000.75,
        platformProfit: 2500.50,
        userRoles: [
          { id: 'user1', email: 'user1@example.com', role: 'referrer' },
          { id: 'user2@example.com', email: 'user2@example.com', role: 'buyer' },
          { id: 'admin-user-id', email: 'admin@example.com', role: 'admin' }, // This ID will be replaced by actual Supabase user IDs
        ],
        logs: [
          { id: 'log1', timestamp: new Date().toISOString(), user: 'user1@example.com', action: 'registration' },
          { id: 'log2', timestamp: new Date().toISOString(), user: 'user2@example.com', action: 'transaction', details: 'Product A purchased' },
          { id: 'log3', timestamp: new Date().toISOString(), user: 'admin@example.com', action: 'payout', details: 'Manual payout to user1' },
        ]
      }
    };
  },

  triggerPayout: async (type: 'manual' | 'automatic', userId?: string, amount?: number): Promise<ApiResponse<any>> => {
    // Placeholder for triggering payouts
    // In a real app, this would interact with your payment processing backend
    console.log(`Triggering ${type} payout for user ${userId || 'all'} with amount ${amount || 'N/A'}`);
    return { success: true, data: { message: `Payout triggered: ${type}` } };
  },

  generateReferralLink: async (userId: string): Promise<ApiResponse<{ referralLink: string }>> => {
    // Assuming BASE_URL is still used for referral link generation
    const BASE_URL = "http://localhost:5000";
    return safeFetch(`${BASE_URL}/referral/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
  },

  // New functions to invoke Supabase Edge Functions for emails
  sendRegistrationEmail: async (userId: string, email: string): Promise<ApiResponse<any>> => {
    const { data, error } = await supabase.functions.invoke('send-registration-email', {
      body: { userId, email },
    });
    if (error) {
      console.error('Supabase function error (send-registration-email):', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  },

  sendTransactionAcceptedEmail: async (userId: string, email: string, transactionId: string, productService: string, referralCommission: number, userProfit: number, currentBalance: number): Promise<ApiResponse<any>> => {
    const { data, error } = await supabase.functions.invoke('send-transaction-accepted-email', {
      body: { userId, email, transactionId, productService, referralCommission, userProfit, currentBalance },
    });
    if (error) {
      console.error('Supabase function error (send-transaction-accepted-email):', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  },

  sendActivityBonusEmail: async (userId: string, email: string, bonusAmount: number): Promise<ApiResponse<any>> => {
    const { data, error } = await supabase.functions.invoke('send-activity-bonus-email', {
      body: { userId, email, bonusAmount },
    });
    if (error) {
      console.error('Supabase function error (send-activity-bonus-email):', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  },

  sendPayoutNotificationEmail: async (userId: string, email: string, amount: number, updatedBalance: number): Promise<ApiResponse<any>> => {
    const { data, error } = await supabase.functions.invoke('send-payout-notification-email', {
      body: { userId, email, amount, updatedBalance },
    });
    if (error) {
      console.error('Supabase function error (send-payout-notification-email):', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  },
};