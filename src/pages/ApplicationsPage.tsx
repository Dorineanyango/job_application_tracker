import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getApplications,
  deleteApplication,
  updateApplication,
} from "@/services/applicationService";
import type { Application, ApplicationStatus } from "@/types";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  Eye,
  Loader2,
  ChevronRight,
  Bell,
  Clock,
  Check,
} from "lucide-react";
import {
  getApplicationReminders,
  createReminder,
  completeReminder,
  deleteReminder,
  requestNotificationPermission,
} from "@/services/reminderService";
import type { Reminder } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

/**
 * Applications List Page Component
 * Displays all job applications with filtering and search
 */
export function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<
    Application[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "All">(
    "All"
  );
  const [reminders, setReminders] = useState<Record<string, Reminder[]>>({});
  const [reminderDialogOpen, setReminderDialogOpen] = useState<string | null>(
    null
  );
  const [reminderMessage, setReminderMessage] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const navigate = useNavigate();
  const { toast } = useToast();

  // Load applications
  useEffect(() => {
    loadApplications();
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    const reminderMap: Record<string, Reminder[]> = {};
    applications.forEach((app) => {
      reminderMap[app.id] = getApplicationReminders(app.id);
    });
    setReminders(reminderMap);
  }, [applications]);

  // Filter applications when search or filter changes
  useEffect(() => {
    filterApplications();
  }, [searchQuery, statusFilter, applications]);

  const loadApplications = async () => {
    try {
      const data = await getApplications();
      setApplications(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load applications.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = applications;

    // Filter by status
    if (statusFilter !== "All") {
      filtered = filtered.filter((app) => app.status === statusFilter);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.company_name.toLowerCase().includes(query) ||
          app.job_title.toLowerCase().includes(query) ||
          app.location?.toLowerCase().includes(query)
      );
    }

    setFilteredApplications(filtered);
  };

  const handleDelete = async (id: string, companyName: string) => {
    try {
      await deleteApplication(id);
      toast({
        title: "Success",
        description: `Application for ${companyName} deleted successfully.`,
      });
      loadApplications();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to delete application.",
        variant: "destructive",
      });
    }
  };

  const handleStatusUpdate = async (
    id: string,
    newStatus: ApplicationStatus,
    companyName: string
  ) => {
    try {
      await updateApplication(id, { status: newStatus });
      toast({
        title: "Status updated",
        description: `${companyName} marked as ${newStatus}.`,
      });
      loadApplications();
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    }
  };

  const handleCreateReminder = (app: Application) => {
    if (!reminderMessage || !reminderDate) {
      toast({
        title: "Fill all fields",
        description: "Enter a message and date.",
        variant: "destructive",
      });
      return;
    }
    createReminder(
      app.id,
      app.company_name,
      app.job_title,
      reminderMessage,
      reminderDate
    );
    toast({
      title: "Reminder set",
      description: `You'll be notified on ${formatDate(reminderDate)}.`,
    });
    setReminderDialogOpen(null);
    setReminderMessage("");
    setReminderDate("");
    loadApplications();
  };

  const handleCompleteReminder = (reminderId: string) => {
    completeReminder(reminderId);
    toast({ title: "Reminder completed" });
    loadApplications();
  };

  const handleDeleteReminder = (reminderId: string) => {
    deleteReminder(reminderId);
    toast({ title: "Reminder deleted" });
    loadApplications();
  };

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
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Applications</h1>
          <p className="text-muted-foreground text-lg">
            Manage all your job applications
          </p>
        </div>
        <Button
          onClick={() => navigate("/applications/new")}
          className="gradient-primary border-none shadow-lg hover:shadow-xl transition-all font-semibold"
        >
          <Plus className="mr-2 h-4 w-4" />
          New Application
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-none shadow-md">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by company, job title, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value: string) =>
                setStatusFilter(value as ApplicationStatus | "All")
              }
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Applied">Applied</SelectItem>
                <SelectItem value="Interview">Interview</SelectItem>
                <SelectItem value="Offer">Offer</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="Accepted">Accepted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredApplications.length > 0 ? (
          filteredApplications.map((app) => (
            <Card
              key={app.id}
              className="card-hover border-none shadow-md cursor-pointer"
              onClick={() => navigate(`/applications/${app.id}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{app.job_title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {app.company_name}
                    </p>
                  </div>
                  {app.company_logo && (
                    <img
                      src={app.company_logo}
                      alt={app.company_name}
                      className="h-10 w-10 rounded object-contain"
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  {app.location && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location:</span>
                      <span>{app.location}</span>
                    </div>
                  )}
                  {app.salary && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Salary:</span>
                      <span>{formatCurrency(app.salary)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Applied:</span>
                    <span>{formatDate(app.created_at)}</span>
                  </div>
                  {app.deadline && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Deadline:</span>
                      <span>{formatDate(app.deadline)}</span>
                    </div>
                  )}
                </div>

                {reminders[app.id] && reminders[app.id].length > 0 && (
                  <div
                    className="space-y-1 mb-2 border-t pt-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {reminders[app.id]
                      .filter((r) => !r.completed)
                      .map((reminder) => (
                        <div
                          key={reminder.id}
                          className="flex items-center justify-between text-xs bg-muted/50 p-2 rounded"
                        >
                          <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            <span>{reminder.message}</span>
                            <span className="text-muted-foreground">
                              • {formatDate(reminder.dueDate)}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleCompleteReminder(reminder.id)
                              }
                              className="h-6 px-2"
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteReminder(reminder.id)}
                              className="h-6 px-2"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                <div
                  className="flex items-center justify-between pt-2 border-t"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 hover:opacity-80 transition ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {app.status}
                        <ChevronRight className="h-3 w-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() =>
                          handleStatusUpdate(
                            app.id,
                            "Applied",
                            app.company_name
                          )
                        }
                      >
                        Applied
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          handleStatusUpdate(
                            app.id,
                            "Interview",
                            app.company_name
                          )
                        }
                      >
                        Interview
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          handleStatusUpdate(app.id, "Offer", app.company_name)
                        }
                      >
                        Offer
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          handleStatusUpdate(
                            app.id,
                            "Rejected",
                            app.company_name
                          )
                        }
                      >
                        Rejected
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          handleStatusUpdate(
                            app.id,
                            "Accepted",
                            app.company_name
                          )
                        }
                      >
                        Accepted
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <div className="flex gap-2">
                    <Dialog
                      open={reminderDialogOpen === app.id}
                      onOpenChange={(open) =>
                        setReminderDialogOpen(open ? app.id : null)
                      }
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Set reminder"
                        >
                          <Bell className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Set Follow-up Reminder</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div>
                            <Label htmlFor="reminder-msg">Message</Label>
                            <Input
                              id="reminder-msg"
                              value={reminderMessage}
                              onChange={(e) =>
                                setReminderMessage(e.target.value)
                              }
                              placeholder="e.g., Follow up on interview"
                            />
                          </div>
                          <div>
                            <Label htmlFor="reminder-date">Date</Label>
                            <Input
                              id="reminder-date"
                              type="datetime-local"
                              value={reminderDate}
                              onChange={(e) => setReminderDate(e.target.value)}
                            />
                          </div>
                          <Button
                            onClick={() => handleCreateReminder(app)}
                            className="w-full"
                          >
                            Set Reminder
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigate(`/applications/${app.id}`)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigate(`/applications/${app.id}/edit`)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete the application for{" "}
                            {app.company_name}. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              handleDelete(app.id, app.company_name)
                            }
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== "All"
                ? "No applications match your filters."
                : "No applications yet."}
            </p>
            {!searchQuery && statusFilter === "All" && (
              <Button
                onClick={() => navigate("/applications/new")}
                className="mt-4"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Application
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      {filteredApplications.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Showing {filteredApplications.length} of {applications.length}{" "}
          applications
        </p>
      )}
    </div>
  );
}
