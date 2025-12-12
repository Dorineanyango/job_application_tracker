import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

/**
 * Supabase Edge Function: Send Email Reminders
 *
 * This function sends daily email reminders for:
 * - Applications with upcoming deadlines (next 3 days)
 * - Pending applications that haven't been updated in 7 days
 *
 * Schedule this function to run daily using Supabase cron jobs
 * or an external scheduler like GitHub Actions
 */

interface Application {
  id: string;
  user_id: string;
  company_name: string;
  job_title: string;
  status: string;
  deadline: string;
  created_at: string;
  updated_at: string;
}

interface User {
  id: string;
  email: string;
  name?: string;
}

// Brevo (Sendinblue) API configuration
const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY");
const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get current date and date 3 days from now
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    // Fetch applications with upcoming deadlines
    const { data: upcomingDeadlines, error: deadlineError } =
      await supabaseAdmin
        .from("applications")
        .select("*, user_id")
        .gte("deadline", today.toISOString().split("T")[0])
        .lte("deadline", threeDaysFromNow.toISOString().split("T")[0])
        .in("status", ["Applied", "Interview"]);

    if (deadlineError) throw deadlineError;

    // Fetch stale applications (not updated in 7 days)
    const { data: staleApplications, error: staleError } = await supabaseAdmin
      .from("applications")
      .select("*, user_id")
      .lte("updated_at", sevenDaysAgo.toISOString())
      .in("status", ["Applied", "Interview"]);

    if (staleError) throw staleError;

    // Group applications by user
    const userApplications = new Map<
      string,
      { deadlines: Application[]; stale: Application[] }
    >();

    upcomingDeadlines?.forEach((app: Application) => {
      if (!userApplications.has(app.user_id)) {
        userApplications.set(app.user_id, { deadlines: [], stale: [] });
      }
      userApplications.get(app.user_id)!.deadlines.push(app);
    });

    staleApplications?.forEach((app: Application) => {
      if (!userApplications.has(app.user_id)) {
        userApplications.set(app.user_id, { deadlines: [], stale: [] });
      }
      userApplications.get(app.user_id)!.stale.push(app);
    });

    // Send emails to each user
    const emailPromises = Array.from(userApplications.entries()).map(
      async ([userId, apps]) => {
        // Get user email
        const { data: user, error: userError } =
          await supabaseAdmin.auth.admin.getUserById(userId);
        if (userError || !user) {
          console.error(`Failed to get user ${userId}:`, userError);
          return;
        }

        // Prepare email content
        const emailHtml = generateEmailHtml(
          user.email!,
          apps.deadlines,
          apps.stale
        );

        // Send email via Brevo
        if (BREVO_API_KEY) {
          await sendEmail(
            user.email!,
            "Job Application Tracker - Daily Reminder",
            emailHtml
          );
        }
      }
    );

    await Promise.all(emailPromises);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Sent ${emailPromises.length} email reminders`,
        stats: {
          upcomingDeadlines: upcomingDeadlines?.length || 0,
          staleApplications: staleApplications?.length || 0,
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

/**
 * Generate HTML email content
 */
function generateEmailHtml(
  userEmail: string,
  deadlines: Application[],
  stale: Application[]
): string {
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
        .content { background: #f9fafb; padding: 20px; }
        .application { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #3b82f6; }
        .footer { text-align: center; padding: 20px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Job Application Tracker</h1>
          <p>Daily Reminder</p>
        </div>
        <div class="content">
  `;

  if (deadlines.length > 0) {
    html += `
      <h2>⏰ Upcoming Deadlines (Next 3 Days)</h2>
      <p>The following applications have deadlines approaching:</p>
    `;
    deadlines.forEach((app) => {
      html += `
        <div class="application">
          <h3>${app.job_title} at ${app.company_name}</h3>
          <p><strong>Status:</strong> ${app.status}</p>
          <p><strong>Deadline:</strong> ${new Date(
            app.deadline
          ).toLocaleDateString()}</p>
        </div>
      `;
    });
  }

  if (stale.length > 0) {
    html += `
      <h2>📋 Pending Applications</h2>
      <p>These applications haven't been updated in 7 days:</p>
    `;
    stale.forEach((app) => {
      html += `
        <div class="application">
          <h3>${app.job_title} at ${app.company_name}</h3>
          <p><strong>Status:</strong> ${app.status}</p>
          <p><strong>Last Updated:</strong> ${new Date(
            app.updated_at
          ).toLocaleDateString()}</p>
        </div>
      `;
    });
  }

  html += `
        </div>
        <div class="footer">
          <p>This is an automated reminder from your Job Application Tracker.</p>
          <p>Stay organized and land your dream job! 🚀</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return html;
}

/**
 * Send email via Brevo API
 */
async function sendEmail(to: string, subject: string, htmlContent: string) {
  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": BREVO_API_KEY!,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "Job Application Tracker",
        email: "noreply@jobtracker.app",
      },
      to: [{ email: to }],
      subject: subject,
      htmlContent: htmlContent,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to send email: ${error}`);
  }

  return response.json();
}
