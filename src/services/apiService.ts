import { toast } from "sonner";

const BASE_URL = "http://localhost:5000";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

const handleResponse = async <T>(response: Response): Promise<ApiResponse<T>> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Something went wrong parsing error" }));
    toast.error(errorData.message || "An unexpected error occurred.");
    return { success: false, error: errorData.message || "An unexpected error occurred." };
  }
  const data = await response.json();
  return { success: true, data };
};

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
  register: async (userData: any): Promise<ApiResponse<any>> => {
    return safeFetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
  },

  login: async (credentials: any): Promise<ApiResponse<{ userId: string }>> => {
    // Placeholder for actual login logic
    // In a real app, this would send credentials and receive a token/user ID
    console.log("Attempting to log in with:", credentials);
    // Simulate API call
    return safeFetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
  },

  chatWithAI: async (message: string, language: string = 'en'): Promise<ApiResponse<{ response: string }>> => {
    return safeFetch(`${BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, language }), // Pass language to the AI backend
    });
  },

  getDashboardData: async (): Promise<ApiResponse<any>> => {
    return safeFetch(`${BASE_URL}/dashboard`);
  },

  getTransactions: async (): Promise<ApiResponse<any>> => {
    return safeFetch(`${BASE_URL}/transactions`);
  },

  getAdminData: async (): Promise<ApiResponse<any>> => {
    return safeFetch(`${BASE_URL}/admin`);
  },

  triggerPayout: async (type: 'manual' | 'automatic'): Promise<ApiResponse<any>> => {
    return safeFetch(`${BASE_URL}/payout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
  },

  generateReferralLink: async (userId: string): Promise<ApiResponse<{ referralLink: string }>> => {
    return safeFetch(`${BASE_URL}/referral/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
  },
};