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
    const { userId, email, bonusAmount } = await req.json();

    const dashboardLink = `https://your-app-domain.com/dashboard`; // Replace with your actual domain

    const htmlContent = `
      <div style="font-family: 'Inter', sans-serif; background-color: #121212; color: #F5F5F5; padding: 20px; border-radius: 12px; max-width: 600px; margin: auto;">
        <h1 style="color: #FF9900; text-align: center;">Congratulations! 100% Weekly Activity Achieved!</h1>
        <p style="font-size: 16px; line-height: 1.5;">Dear User,</p>
        <p style="font-size: 16px; line-height: 1.5;">We're thrilled to inform you that you've reached <strong>100% weekly activity</strong> on SofiIA! Your dedication is truly paying off.</p>
        <p style="font-size: 16px; line-height: 1.5;">As a reward for your outstanding engagement, you have earned a bonus of <strong>$${bonusAmount.toFixed(2)}</strong>!</p>
        <p style="font-size: 16px; line-height: 1.5;">Keep up the great work and continue to maximize your earnings. Check your <a href="${dashboardLink}" style="color: #FF9900; text-decoration: none;">Dashboard</a> for more details.</p>
        <p style="font-size: 16px; line-height: 1.5;">Best regards,<br>The SofiIA Team</p>
        <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #BBBBBB;">
          <p>&copy; ${new Date().getFullYear()} SofiIA. All rights reserved.</p>
        </div>
      </div>
    `;

    const EMAIL_SERVICE_API_KEY = Deno.env.get('EMAIL_SERVICE_API_KEY');
    const EMAIL_SENDER = Deno.env.get('EMAIL_SENDER') || 'no-reply@your-app-domain.com';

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
        subject: 'You Reached 100% Weekly Activity on SofiIA!',
        content: [{ type: 'text/html', value: htmlContent }],
      }),
    });

    if (!sendEmailResponse.ok) {
      const errorText = await sendEmailResponse.text();
      console.error('Failed to send activity bonus email:', sendEmailResponse.status, errorText);
      return new Response(JSON.stringify({ success: false, message: 'Failed to send activity bonus email.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    return new Response(JSON.stringify({ success: true, message: 'Activity bonus email sent.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Error in send-activity-bonus-email:', error.message);
    return new Response(JSON.stringify({ success: false, message: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});