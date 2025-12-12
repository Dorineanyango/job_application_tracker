import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  getApplication,
  updateApplication,
} from "@/services/applicationService";
import type {
  Application,
  ApplicationFormData,
  ApplicationStatus,
} from "@/types";
import { ArrowLeft, Loader2, Save } from "lucide-react";

/**
 * Edit Application Page Component
 * Form to edit an existing job application
 */
export function EditApplicationPage() {
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<Application | null>(null);
  const [formData, setFormData] = useState<ApplicationFormData>({
    company_name: "",
    job_title: "",
    location: "",
    job_link: "",
    salary: undefined,
    status: "Applied",
    recruiter_email: "",
    notes: "",
    deadline: "",
    company_logo: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    async function fetchApplication() {
      if (!id) return;

      try {
        const data = await getApplication(id);
        if (data) {
          setApplication(data);
          setFormData({
            company_name: data.company_name,
            job_title: data.job_title,
            location: data.location || "",
            job_link: data.job_link || "",
            salary: data.salary,
            status: data.status,
            recruiter_email: data.recruiter_email || "",
            notes: data.notes || "",
            deadline: data.deadline || "",
            company_logo: data.company_logo || "",
          });
        } else {
          toast({
            title: "Error",
            description: "Application not found.",
            variant: "destructive",
          });
          navigate("/applications");
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch application.",
          variant: "destructive",
        });
        navigate("/applications");
      } finally {
        setLoading(false);
      }
    }

    fetchApplication();
  }, [id, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setSaving(true);

    try {
      // Track if status changed for activity log
      const statusChanged =
        application && application.status !== formData.status;
      const oldStatus = application?.status;

      await updateApplication(id, formData);

      // Log activity if status changed (stored in localStorage for now)
      if (statusChanged && oldStatus) {
        const activityLog = JSON.parse(
          localStorage.getItem(`activity_${id}`) || "[]"
        );
        activityLog.unshift({
          id: Date.now().toString(),
          application_id: id,
          action: "status_change",
          old_value: oldStatus,
          new_value: formData.status,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem(`activity_${id}`, JSON.stringify(activityLog));
      }

      toast({
        title: "Success",
        description: "Application updated successfully!",
      });
      navigate(`/applications/${id}`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update application.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof ApplicationFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!application) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-4">
        <Button
          variant="ghost"
          onClick={() => navigate(`/applications/${id}`)}
          className="hover:bg-primary/10"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Application
        </Button>
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Edit Application</h1>
          <p className="text-muted-foreground text-lg">
            Update your application for {application.company_name}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Application Details</CardTitle>
            <CardDescription>
              Make changes to your job application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Job Link */}
            <div className="space-y-2">
              <Label htmlFor="job_link">Job URL</Label>
              <Input
                id="job_link"
                type="url"
                placeholder="https://company.com/jobs/..."
                value={formData.job_link}
                onChange={(e) => handleChange("job_link", e.target.value)}
                disabled={saving}
              />
            </div>

            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="company_name">
                Company Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="company_name"
                type="text"
                placeholder="e.g., Google"
                value={formData.company_name}
                onChange={(e) => handleChange("company_name", e.target.value)}
                required
                disabled={saving}
              />
            </div>

            {/* Job Title */}
            <div className="space-y-2">
              <Label htmlFor="job_title">
                Job Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="job_title"
                type="text"
                placeholder="e.g., Senior Software Engineer"
                value={formData.job_title}
                onChange={(e) => handleChange("job_title", e.target.value)}
                required
                disabled={saving}
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                type="text"
                placeholder="e.g., San Francisco, CA"
                value={formData.location}
                onChange={(e) => handleChange("location", e.target.value)}
                disabled={saving}
              />
            </div>

            {/* Salary */}
            <div className="space-y-2">
              <Label htmlFor="salary">Salary (USD)</Label>
              <Input
                id="salary"
                type="number"
                placeholder="e.g., 120000"
                value={formData.salary || ""}
                onChange={(e) =>
                  handleChange(
                    "salary",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                disabled={saving}
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status">
                Status <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value: string) =>
                  handleChange("status", value as ApplicationStatus)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Applied">Applied</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                  <SelectItem value="Accepted">Accepted</SelectItem>
                </SelectContent>
              </Select>
              {application.status !== formData.status && (
                <p className="text-xs text-primary">
                  Status will change from "{application.status}" to "
                  {formData.status}"
                </p>
              )}
            </div>

            {/* Recruiter Email */}
            <div className="space-y-2">
              <Label htmlFor="recruiter_email">Recruiter Email</Label>
              <Input
                id="recruiter_email"
                type="email"
                placeholder="recruiter@company.com"
                value={formData.recruiter_email}
                onChange={(e) =>
                  handleChange("recruiter_email", e.target.value)
                }
                disabled={saving}
              />
            </div>

            {/* Deadline */}
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => handleChange("deadline", e.target.value)}
                disabled={saving}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes about this application..."
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                rows={4}
                disabled={saving}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/applications/${id}`)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="gradient-primary border-none shadow-lg hover:shadow-xl transition-all font-semibold"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
