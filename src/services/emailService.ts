import { apiService } from "./apiService";
import { toast } from "sonner";

export const emailService = {
  triggerRegistrationEmail: async (userId: string, email: string) => {
    const result = await apiService.register({ userId, email, action: "send_welcome_email" });
    if (result.success) {
      toast.success("Welcome email triggered successfully!");
    } else {
      toast.error("Failed to trigger welcome email.");
    }
  },

  triggerAcceptedTransactionEmail: async (userId: string, transactionId: string) => {
    // This would typically call a specific backend endpoint for this action
    const result = await apiService.register({ userId, transactionId, action: "send_transaction_accepted_email" });
    if (result.success) {
      toast.success("Transaction accepted email triggered!");
    } else {
      toast.error("Failed to trigger transaction accepted email.");
    }
  },

  triggerActivityBonusEmail: async (userId: string) => {
    // This would typically call a specific backend endpoint for this action
    const result = await apiService.register({ userId, action: "send_activity_bonus_email" });
    if (result.success) {
      toast.success("Activity bonus email triggered!");
    } else {
      toast.error("Failed to trigger activity bonus email.");
    }
  },

  triggerPayoutNotificationEmail: async (userId: string, amount: number) => {
    // This would typically call a specific backend endpoint for this action
    const result = await apiService.register({ userId, amount, action: "send_payout_notification_email" });
    if (result.success) {
      toast.success("Payout notification email triggered!");
    } else {
      toast.error("Failed to trigger payout notification email.");
    }
  },
};