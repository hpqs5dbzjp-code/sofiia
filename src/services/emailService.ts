import { apiService } from "./apiService";
import { toast } from "sonner";
import i18n from "@/i18n"; // Import i18n instance

export const emailService = {
  triggerRegistrationEmail: async (userId: string, email: string) => {
    // In a real app, you might fetch the user's email from their profile
    const result = await apiService.sendRegistrationEmail(userId, email);
    if (result.success) {
      toast.success(i18n.t("welcome_email_triggered_success"));
    } else {
      toast.error(result.error || i18n.t("welcome_email_triggered_fail"));
    }
  },

  triggerAcceptedTransactionEmail: async (userId: string, email: string, transactionId: string, productService: string, referralCommission: number, userProfit: number, currentBalance: number) => {
    const result = await apiService.sendTransactionAcceptedEmail(userId, email, transactionId, productService, referralCommission, userProfit, currentBalance);
    if (result.success) {
      toast.success(i18n.t("transaction_accepted_email_triggered_success"));
    } else {
      toast.error(result.error || i18n.t("transaction_accepted_email_triggered_fail"));
    }
  },

  triggerActivityBonusEmail: async (userId: string, email: string, bonusAmount: number) => {
    const result = await apiService.sendActivityBonusEmail(userId, email, bonusAmount);
    if (result.success) {
      toast.success(i18n.t("activity_bonus_email_triggered_success"));
    } else {
      toast.error(result.error || i18n.t("activity_bonus_email_triggered_fail"));
    }
  },

  triggerPayoutNotificationEmail: async (userId: string, email: string, amount: number, updatedBalance: number) => {
    const result = await apiService.sendPayoutNotificationEmail(userId, email, amount, updatedBalance);
    if (result.success) {
      toast.success(i18n.t("payout_notification_email_triggered_success"));
    } else {
      toast.error(result.error || i18n.t("payout_notification_email_triggered_fail"));
    }
  },
};