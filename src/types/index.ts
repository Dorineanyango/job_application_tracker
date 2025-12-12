/**
 * Database Types
 * These types match the Supabase database schema
 */

// Application status enum
export type ApplicationStatus =
  | "Applied"
  | "Interview"
  | "Offer"
  | "Rejected"
  | "Accepted";

// File type enum
export type FileType = "CV" | "Cover Letter" | "Other";

// File tag enum
export type FileTag = "frontend" | "backend" | "general" | "remote" | "other";

// User profile from Supabase Auth
export interface User {
  id: string;
  email: string;
  name?: string;
  created_at: string;
}

// Job Application
export interface Application {
  id: string;
  user_id: string;
  company_name: string;
  job_title: string;
  location?: string;
  job_link?: string;
  salary?: number;
  status: ApplicationStatus;
  recruiter_email?: string;
  notes?: string;
  deadline?: string;
  company_logo?: string;
  created_at: string;
  updated_at: string;
}

// File
export interface File {
  id: string;
  user_id: string;
  application_id?: string;
  file_name: string;
  file_url: string;
  file_type: FileType;
  file_tag?: FileTag;
  created_at: string;
}

// Form types for creating/updating applications
export interface ApplicationFormData {
  company_name: string;
  job_title: string;
  location?: string;
  job_link?: string;
  salary?: number;
  status: ApplicationStatus;
  recruiter_email?: string;
  notes?: string;
  deadline?: string;
  company_logo?: string;
}

// Dashboard statistics
export interface DashboardStats {
  total: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
  accepted: number;
}

// Weekly application data for charts
export interface WeeklyData {
  week: string;
  count: number;
}

// Job metadata from LinkPreview API
export interface JobMetadata {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

// Toast notification type
export interface ToastMessage {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

// Reminder for follow-ups
export interface Reminder {
  id: string;
  applicationId: string;
  companyName: string;
  jobTitle: string;
  message: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

// Activity log entry for tracking changes
export interface ActivityLog {
  id: string;
  applicationId: string;
  action: string;
  previousValue?: string;
  newValue?: string;
  timestamp: string;
}

// Application goal for tracking weekly/monthly targets
export interface ApplicationGoal {
  id: string;
  type: "weekly" | "monthly";
  target: number;
  startDate: string;
  endDate: string;
  createdAt: string;
}

// Interview prep note
export interface InterviewNote {
  id: string;
  applicationId: string;
  type: "question" | "answer" | "research" | "talking_point" | "general";
  content: string;
  createdAt: string;
  updatedAt: string;
}
