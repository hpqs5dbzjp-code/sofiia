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
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next"; // Import useTranslation

const RegistrationPage = () => {
  const { t } = useTranslation(); // Initialize useTranslation
  const [referralLink, setReferralLink] = useState<string | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const formSchema = z.object({
    email: z.string().email({ message: t("invalid_email") }),
    password: z.string().min(8, { message: t("password_min_length") }),
    confirmPassword: z.string(),
    role: z.enum(["referral", "owner", "buyer"], { message: t("select_role_prompt") }),
    country: z.string().min(1, { message: t("select_your_country") }),
    language: z.string().min(1, { message: t("select_your_preferred_language") }),
    agreement: z.boolean().refine((val) => val === true, {
      message: t("terms_agreement_required"),
    }),
  }).refine((data) => data.password === data.confirmPassword, {
    message: t("passwords_dont_match"),
    path: ["confirmPassword"],
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      role: "buyer",
      country: "",
      language: "",
      agreement: false,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    toast.loading(t("registering_user"));
    const result = await apiService.register(values);
    toast.dismiss();

    if (result.success) {
      toast.success(t("registration_successful_toast"));
      const userId = result.data?.userId || "temp-user-id";
      login(userId);
      const generatedLink = referralLinkGenerator(userId);
      setReferralLink(generatedLink);
      toast.info(`${t("your_referral_link")}: ${generatedLink}`, { duration: 5000 });
      emailService.triggerRegistrationEmail(userId, values.email);
      navigate("/");
    } else {
      toast.error(result.error || t("registration_failed_toast"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-card p-10 rounded-lg shadow-md">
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
                  <FormLabel>{t("email")}</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} />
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
                  <FormLabel>{t("password")}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="********" {...field} />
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
                  <FormLabel>{t("confirm_password")}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="********" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("role")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("select_a_role")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="referral">{t("referral_role")}</SelectItem>
                      <SelectItem value="owner">{t("owner_role")}</SelectItem>
                      <SelectItem value="buyer">{t("buyer_role")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {t("role_description")}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("country")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("select_your_country")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
                  <FormLabel>{t("language")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("select_your_preferred_language")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      {t("agreement_label")}
                    </FormLabel>
                    <FormDescription>
                      {t("agreement_description")}
                    </FormDescription>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">{t("register")}</Button>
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