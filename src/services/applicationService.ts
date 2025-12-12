import { supabase } from "@/lib/supabase";
import type { Application, ApplicationFormData } from "@/types";

/**
 * Application Service
 * Handles all CRUD operations for job applications
 */

/**
 * Fetch all applications for the current user
 */
export async function getApplications(): Promise<Application[]> {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching applications:", error);
    throw error;
  }

  return data || [];
}

/**
 * Fetch a single application by ID
 */
export async function getApplication(id: string): Promise<Application | null> {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching application:", error);
    throw error;
  }

  return data;
}

/**
 * Create a new application
 */
export async function createApplication(
  applicationData: ApplicationFormData
): Promise<Application> {
  // Ensure we attach the current user's id to satisfy RLS policies
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Error getting current user:", userError);
    throw userError;
  }

  if (!user) {
    throw new Error("Not authenticated");
  }

  const payload = { ...applicationData, user_id: user.id } as any;

  const { data, error } = await supabase
    .from("applications")
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error("Error creating application:", error);
    throw error;
  }

  return data;
}

/**
 * Update an existing application
 */
export async function updateApplication(
  id: string,
  applicationData: Partial<ApplicationFormData>
): Promise<Application> {
  const { data, error } = await supabase
    .from("applications")
    .update({ ...applicationData, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating application:", error);
    throw error;
  }

  return data;
}

/**
 * Delete an application
 */
export async function deleteApplication(id: string): Promise<void> {
  const { error } = await supabase.from("applications").delete().eq("id", id);

  if (error) {
    console.error("Error deleting application:", error);
    throw error;
  }
}

/**
 * Get applications grouped by status
 */
export async function getApplicationsByStatus() {
  const applications = await getApplications();

  return applications.reduce((acc, app) => {
    if (!acc[app.status]) {
      acc[app.status] = [];
    }
    acc[app.status].push(app);
    return acc;
  }, {} as Record<string, Application[]>);
}

/**
 * Get applications created in the last N days
 */
export async function getRecentApplications(
  days: number = 30
): Promise<Application[]> {
  const date = new Date();
  date.setDate(date.getDate() - days);

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .gte("created_at", date.toISOString())
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching recent applications:", error);
    throw error;
  }

  return data || [];
}

/**
 * Get applications with upcoming deadlines
 */
export async function getUpcomingDeadlines(): Promise<Application[]> {
  const today = new Date().toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .gte("deadline", today)
    .order("deadline", { ascending: true })
    .limit(5);

  if (error) {
    console.error("Error fetching upcoming deadlines:", error);
    throw error;
  }

  return data || [];
}

/**
 * Search applications by company name or job title
 */
export async function searchApplications(
  query: string
): Promise<Application[]> {
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .or(`company_name.ilike.%${query}%,job_title.ilike.%${query}%`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error searching applications:", error);
    throw error;
  }

  return data || [];
}
