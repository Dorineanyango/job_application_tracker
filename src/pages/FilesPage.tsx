import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { getFiles, uploadFile, deleteFile } from "@/services/fileService";
import { getApplications } from "@/services/applicationService";
import type { File as AppFile, FileType, FileTag, Application } from "@/types";
import { formatDate } from "@/lib/utils";
import {
  Upload,
  Trash2,
  ExternalLink,
  Loader2,
  FileText,
  Link as LinkIcon,
} from "lucide-react";

/**
 * Files Page Component
 * Manage uploaded CVs, cover letters, and other documents
 */
export function FilesPage() {
  const [files, setFiles] = useState<AppFile[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterType, setFilterType] = useState<FileType | "All">("All");
  const [filterTag, setFilterTag] = useState<FileTag | "All">("All");
  const { toast } = useToast();

  // Form state for file upload
  const [selectedFile, setSelectedFile] = useState<globalThis.File | null>(
    null
  );
  const [fileType, setFileType] = useState<FileType>("CV");
  const [fileTag, setFileTag] = useState<FileTag>("general");
  const [linkedApplication, setLinkedApplication] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [filesData, appsData] = await Promise.all([
        getFiles(),
        getApplications(),
      ]);
      setFiles(filesData);
      setApplications(appsData);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load files.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "Error",
        description: "Please select a file to upload.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      await uploadFile(
        selectedFile,
        fileType,
        fileTag,
        linkedApplication && linkedApplication !== "none"
          ? linkedApplication
          : undefined
      );
      toast({
        title: "Success",
        description: "File uploaded successfully!",
      });
      setDialogOpen(false);
      resetForm();
      loadData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to upload file.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, fileName: string) => {
    try {
      await deleteFile(id);
      toast({
        title: "Success",
        description: `${fileName} deleted successfully.`,
      });
      loadData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to delete file.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setFileType("CV");
    setFileTag("general");
    setLinkedApplication("");
  };

  const getLinkedApplication = (applicationId?: string) => {
    if (!applicationId) return null;
    return applications.find((app) => app.id === applicationId);
  };

  const filteredFiles = files.filter((file) => {
    if (filterType !== "All" && file.file_type !== filterType) return false;
    if (filterTag !== "All" && file.file_tag !== filterTag) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-32 w-32 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Files</h1>
          <p className="text-muted-foreground mt-1">
            Manage your CVs, cover letters, and documents
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Upload File
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload New File</DialogTitle>
              <DialogDescription>
                Upload a CV, cover letter, or other document
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="file">File</Label>
                <Input
                  id="file"
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  accept=".pdf,.doc,.docx,.txt"
                  disabled={uploading}
                />
                <p className="text-xs text-muted-foreground">
                  Supported: PDF, DOC, DOCX, TXT (Max 50MB)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fileType">File Type</Label>
                <Select
                  value={fileType}
                  onValueChange={(value: string) =>
                    setFileType(value as FileType)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CV">CV / Resume</SelectItem>
                    <SelectItem value="Cover Letter">Cover Letter</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fileTag">Tag (Optional)</Label>
                <Select
                  value={fileTag}
                  onValueChange={(value: string) =>
                    setFileTag(value as FileTag)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="frontend">Frontend</SelectItem>
                    <SelectItem value="backend">Backend</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkedApp">
                  Link to Application (Optional)
                </Label>
                <Select
                  value={linkedApplication}
                  onValueChange={setLinkedApplication}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select application" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {applications.map((app) => (
                      <SelectItem key={app.id} value={app.id}>
                        {app.job_title} at {app.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={uploading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
              >
                {uploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Upload"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-md">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select
              value={filterType}
              onValueChange={(value: string) =>
                setFilterType(value as FileType | "All")
              }
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Types</SelectItem>
                <SelectItem value="CV">CV / Resume</SelectItem>
                <SelectItem value="Cover Letter">Cover Letter</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filterTag}
              onValueChange={(value: string) =>
                setFilterTag(value as FileTag | "All")
              }
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by tag" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Tags</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="frontend">Frontend</SelectItem>
                <SelectItem value="backend">Backend</SelectItem>
                <SelectItem value="remote">Remote</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Files Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredFiles.length > 0 ? (
          filteredFiles.map((file) => {
            const linkedApp = getLinkedApplication(file.application_id);
            return (
              <Card key={file.id} className="card-hover border-none shadow-md">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">
                          {file.file_name}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {file.file_type}
                          {file.file_tag && ` • ${file.file_tag}`}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    Uploaded {formatDate(file.created_at)}
                  </div>

                  {linkedApp && (
                    <div className="flex items-center gap-2 text-sm p-2 bg-muted rounded-md">
                      <LinkIcon className="h-4 w-4" />
                      <span className="truncate">
                        {linkedApp.job_title} at {linkedApp.company_name}
                      </span>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      className="flex-1"
                    >
                      <a
                        href={file.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View
                      </a>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete {file.file_name}. This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              handleDelete(file.id, file.file_name)
                            }
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No files yet</h3>
            <p className="text-muted-foreground mt-2">
              {filterType !== "All" || filterTag !== "All"
                ? "No files match your filters."
                : "Upload your first CV or cover letter!"}
            </p>
            <Button onClick={() => setDialogOpen(true)} className="mt-4">
              <Upload className="mr-2 h-4 w-4" />
              Upload File
            </Button>
          </div>
        )}
      </div>

      {filteredFiles.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Showing {filteredFiles.length} of {files.length} files
        </p>
      )}
    </div>
  );
}
