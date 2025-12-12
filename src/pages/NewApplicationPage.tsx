import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
import { createApplication } from "@/services/applicationService";
import { autoFillFromUrl } from "@/services/jobMetadataService";
import type { ApplicationFormData, ApplicationStatus } from "@/types";
import { ArrowLeft, Loader2, Wand2 } from "lucide-react";

/**
 * New Application Page Component
 * Form to create a new job application with auto-fill feature
 */
export function NewApplicationPage() {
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
  const [loading, setLoading] = useState(false);
  const [autoFilling, setAutoFilling] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  // Auto-fill job details from URL
  const handleAutoFill = async () => {
    if (!formData.job_link) {
      toast({
        title: "Error",
        description: "Please enter a job URL first.",
        variant: "destructive",
      });
      return;
    }

    setAutoFilling(true);
    try {
      const metadata = await autoFillFromUrl(formData.job_link);

      // Only update if we got actual data
      const hasData = metadata.company_name && metadata.company_name !== "";

      if (hasData) {
        setFormData((prev) => ({
          ...prev,
          company_name: metadata.company_name || prev.company_name,
          job_title: metadata.job_title || prev.job_title,
          company_logo: metadata.company_logo || prev.company_logo,
        }));
        toast({
          title: "Success",
          description: "Job details auto-filled successfully!",
        });
      } else {
        toast({
          title: "Info",
          description:
            "Could not extract details from this URL. Please enter company and job title manually.",
        });
      }
    } catch (error: any) {
      toast({
        title: "Warning",
        description: "Could not auto-fill job details. Please enter manually.",
        variant: "destructive",
      });
    } finally {
      setAutoFilling(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createApplication(formData);
      toast({
        title: "Success",
        description: "Application created successfully!",
      });
      navigate("/applications");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create application.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof ApplicationFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // If navigated from Discover with a job_link param, prefill and auto-run auto-fill
  useEffect(() => {
    const link = searchParams.get("job_link");
    if (link) {
      setFormData((prev) => ({ ...prev, job_link: link }));
      // Auto-run after a short tick so state applies
      const t = setTimeout(() => {
        handleAutoFill();
      }, 50);
      return () => clearTimeout(t);
    }
  }, [searchParams]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="space-y-4">
        <Button
          variant="ghost"
          onClick={() => navigate("/applications")}
          className="hover:bg-primary/10"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Applications
        </Button>
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Add New Application</h1>
          <p className="text-muted-foreground text-lg">
            Track a new job application
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Application Details</CardTitle>
            <CardDescription>
              Enter the details of your job application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Job Link with Auto-fill */}
            <div className="space-y-2">
              <Label htmlFor="job_link">Job URL (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="job_link"
                  type="url"
                  placeholder="https://company.com/jobs/..."
                  value={formData.job_link}
                  onChange={(e) => handleChange("job_link", e.target.value)}
                  disabled={loading || autoFilling}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAutoFill}
                  disabled={!formData.job_link || loading || autoFilling}
                >
                  {autoFilling ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Auto-fill
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Paste a job URL and click Auto-fill to automatically populate
                job details
              </p>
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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/applications")}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="gradient-primary border-none shadow-lg hover:shadow-xl transition-all font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Application"
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
