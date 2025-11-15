"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { apiService } from "@/services/apiService";
import { referralLinkGenerator } from "@/utils/referralLinkGenerator";
import { emailService } from "@/services/emailService";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// Define an interface for the form values to resolve circular dependency
interface RegistrationFormValues {
  email: string;
  password: string;
  confirmPassword: string;
  role?: Array<"referral" | "owner" | "buyer">;
  country: string;
  language: string;
  agreement: boolean;
  emailSubscription?: boolean;
}

const RegistrationPage = () => {
  const { t } = useTranslation();
  const [referralLink, setReferralLink] = useState<string | null>(null);
  const navigate = useNavigate();

  const formSchema = z.object({
    email: z.string().email({ message: t("invalid_email") }),
    password: z.string().min(8, { message: t("password_min_length") }),
    confirmPassword: z.string(),
    role: z.array(z.enum(["referral", "owner", "buyer"])).optional(),
    country: z.string().min(1, { message: t("select_your_country") }),
    language: z.string().min(1, { message: t("select_your_preferred_language") }),
    agreement: z.boolean().refine((val: boolean) => val === true, {
      message: t("terms_agreement_required"),
    }),
    emailSubscription: z.boolean().default(false).optional(),
  }).refine((data: RegistrationFormValues) => data.password === data.confirmPassword, {
    message: t("passwords_dont_match"),
    path: ["confirmPassword"],
  });

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      role: [],
      country: "",
      language: "",
      agreement: false,
      emailSubscription: false,
    },
  });

  const onSubmit = async (values: RegistrationFormValues) => {
    toast.loading(t("registering_user"));
    console.log("Attempting registration with values:", values);
    const result = await apiService.register({
      email: values.email,
      password: values.password,
      role: values.role,
    });
    toast.dismiss();
    console.log("Registration API result:", result);

    if (result.success && result.data?.userId) {
      toast.success(t("registration_successful_toast"));
      const userId = result.data.userId;
      const generatedLink = referralLinkGenerator(userId);
      setReferralLink(generatedLink);
      toast.info(`${t("your_referral_link")}: ${generatedLink}`, { duration: 5000 });
      emailService.triggerRegistrationEmail(userId, values.email);
      navigate("/"); // Navigate to home after successful registration and login
    } else {
      toast.error(result.error || t("registration_failed_toast"));
      if (result.error?.includes("confirm your account")) {
        // If email confirmation is required, don't navigate, let user see the message
        // and manually log in after confirmation.
      } else {
        // For other errors, user might want to try again on the same page
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-card p-10 rounded-lg shadow-md text-card-foreground">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">
            {t("registration_page_title")}
          </h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {t("registration_page_description")}
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">{t("email")}</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} className="bg-input text-foreground border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">{t("password")}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="********" {...field} className="bg-input text-foreground border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">{t("confirm_password")}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="********" {...field} className="bg-input text-foreground border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field: _field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">{t("role")}</FormLabel>
                  <FormDescription className="text-muted-foreground">
                    {t("role_description")}
                  </FormDescription>
                  <div className="space-y-2">
                    {["referral", "owner", "buyer"].map((roleOption) => (
                      <FormField
                        key={roleOption}
                        control={form.control}
                        name="role"
                        render={({ field: innerField }) => {
                          const isChecked = innerField.value?.includes(roleOption as "referral" | "owner" | "buyer");
                          return (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={isChecked}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? innerField.onChange([...(innerField.value || []), roleOption as "referral" | "owner" | "buyer"])
                                      : innerField.onChange(
                                          innerField.value?.filter(
                                            (role: "referral" | "owner" | "buyer") => role !== (roleOption as "referral" | "owner" | "buyer")
                                          )
                                        );
                                  }}
                                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                />
                              </FormControl>
                              <FormLabel className="font-normal text-foreground">
                                {t(`${roleOption}_role`)}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">{t("country")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-input text-foreground border-border">
                        <SelectValue placeholder={t("select_your_country")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-popover text-popover-foreground border-border">
                      <SelectItem value="usa">{t("usa")}</SelectItem>
                      <SelectItem value="uk">{t("uk")}</SelectItem>
                      <SelectItem value="canada">{t("canada")}</SelectItem>
                      <SelectItem value="australia">{t("australia")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">{t("language")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-input text-foreground border-border">
                        <SelectValue placeholder={t("select_your_preferred_language")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-popover text-popover-foreground border-border">
                      <SelectItem value="en">{t("english")}</SelectItem>
                      <SelectItem value="es">{t("spanish")}</SelectItem>
                      <SelectItem value="fr">{t("french")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="agreement"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-foreground">
                      {t("agreement_label")}
                    </FormLabel>
                    <FormDescription className="text-muted-foreground">
                      {t("agreement_description")}
                    </FormDescription>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="emailSubscription"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="border-border data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-foreground">
                      {t("email_subscription_label")}
                    </FormLabel>
                    <FormDescription className="text-muted-foreground">
                      {t("email_subscription_description")}
                    </FormDescription>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-md">{t("register")}</Button>
          </form>
        </Form>
        {referralLink && (
          <div className="mt-4 p-4 bg-success-background border border-success-border rounded-md text-sm text-success-foreground">
            <p className="font-medium">{t("your_referral_link")}</p>
            <a href={referralLink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
              {referralLink}
            </a>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(referralLink);
                toast.info(t("referral_link_copied_toast"));
              }}
              className="ml-2 text-success-foreground hover:bg-success-background/50"
            >
              {t("copy")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistrationPage;