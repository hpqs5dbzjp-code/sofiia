import { apiService } from "./apiService";
import { toast } from "sonner";
import i18n from "@/i18n"; // Import i18n instance

export const emailService = {
  triggerRegistrationEmail: async (userId: string, email: string) => {
    const result = await apiService.register({ userId, email, action: "send_welcome_email" });
    if (result.success) {
      toast.success(i18n.t("welcome_email_triggered_success"));
    } else {
      toast.error(i18n.t("welcome_email_triggered_fail"));
    }
  },

  triggerAcceptedTransactionEmail: async (userId: string, transactionId: string) => {
    const result = await apiService.register({ userId, transactionId, action: "send_transaction_accepted_email" });
    if (result.success) {
      toast.success(i18n.t("transaction_accepted_email_triggered_success"));
    } else {
      toast.error(i18n.t("transaction_accepted_email_triggered_fail"));
    }
  },

  triggerActivityBonusEmail: async (userId: string) => {
    const result = await apiService.register({ userId, action: "send_activity_bonus_email" });
    if (result.success) {
      toast.success(i18n.t("activity_bonus_email_triggered_success"));
    } else {
      toast.error(i18n.t("activity_bonus_email_triggered_fail"));
    }
  },

  triggerPayoutNotificationEmail: async (userId: string, amount: number) => {
    const result = await apiService.register({ userId, amount, action: "send_payout_notification_email" });
    if (result.success) {
      toast.success(i18n.t("payout_notification_email_triggered_success"));
    } else {
      toast.error(i18n.t("payout_notification_email_triggered_fail"));
    }
  },
};