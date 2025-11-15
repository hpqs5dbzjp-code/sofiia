import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, email } = await req.json();

    // In a real application, you might fetch user data from Supabase DB here
    // const supabaseClient = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '');
    // const { data: userProfile, error } = await supabaseClient.from('profiles').select('*').eq('id', userId).single();

    const dashboardLink = `https://your-app-domain.com/dashboard`; // Replace with your actual domain
    const tutorialLink = `https://your-app-domain.com/help`; // Replace with your actual domain

    const htmlContent = `
      <div style="font-family: 'Inter', sans-serif; background-color: #121212; color: #F5F5F5; padding: 20px; border-radius: 12px; max-width: 600px; margin: auto;">
        <h1 style="color: #FF9900; text-align: center;">Welcome to SofiIA!</h1>
        <p style="font-size: 16px; line-height: 1.5;">Dear User,</p>
        <p style="font-size: 16px; line-height: 1.5;">Thank you for registering with SofiIA, your intelligent platform for referrals, analytics, and financial management.</p>
        <p style="font-size: 16px; line-height: 1.5;">Here are some quick tips to get started:</p>
        <ul style="font-size: 16px; line-height: 1.5; list-style-type: disc; margin-left: 20px;">
          <li>Explore your <a href="${dashboardLink}" style="color: #FF9900; text-decoration: none;">Dashboard</a> to view your statistics and transactions.</li>
          <li>Chat with our AI assistant for any questions or commands.</li>
          <li>Check out our <a href="${tutorialLink}" style="color: #FF9900; text-decoration: none;">Tutorials</a> for step-by-step guidance.</li>
        </ul>
        <p style="font-size: 16px; line-height: 1.5;">We're excited to have you on board!</p>
        <p style="font-size: 16px; line-height: 1.5;">Best regards,<br>The SofiIA Team</p>
        <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #BBBBBB;">
          <p>&copy; ${new Date().getFullYear()} SofiIA. All rights reserved.</p>
        </div>
      </div>
    `;

    // Placeholder for sending email via an external service (e.g., SendGrid, Resend)
    // You will need to replace this with actual API call to your email service
    // and set EMAIL_SERVICE_API_KEY as a Supabase secret.
    const EMAIL_SERVICE_API_KEY = Deno.env.get('EMAIL_SERVICE_API_KEY');
    const EMAIL_SENDER = Deno.env.get('EMAIL_SENDER') || 'no-reply@your-app-domain.com'; // Replace with your sender email

    if (!EMAIL_SERVICE_API_KEY) {
      console.error('EMAIL_SERVICE_API_KEY is not set.');
      return new Response(JSON.stringify({ success: false, message: 'Email service API key not configured.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    const sendEmailResponse = await fetch('https://api.sendgrid.com/v3/mail/send', { // Example for SendGrid
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${EMAIL_SERVICE_API_KEY}`,
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email }] }],
        from: { email: EMAIL_SENDER, name: 'SofiIA' },
        subject: 'Welcome to SofiIA - Your Registration is Complete!',
        content: [{ type: 'text/html', value: htmlContent }],
      }),
    });

    if (!sendEmailResponse.ok) {
      const errorText = await sendEmailResponse.text();
      console.error('Failed to send registration email:', sendEmailResponse.status, errorText);
      return new Response(JSON.stringify({ success: false, message: 'Failed to send registration email.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    return new Response(JSON.stringify({ success: true, message: 'Registration email sent.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Error in send-registration-email:', error.message);
    return new Response(JSON.stringify({ success: false, message: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});