import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  getApplications,
  getUpcomingDeadlines,
} from "@/services/applicationService";
import { exportToCSV, exportToPDF } from "@/services/exportService";
import {
  getUpcomingReminders,
  checkDueReminders,
} from "@/services/reminderService";
import type { Application, DashboardStats, Reminder } from "@/types";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import {
  Briefcase,
  Clock,
  TrendingUp,
  FileText,
  Download,
  Plus,
  Calendar,
  Bell,
} from "lucide-react";
import { format, startOfWeek, parseISO, subWeeks } from "date-fns";
import { GoalsWidget } from "@/components/GoalsWidget";

/**
 * Dashboard Page Component
 * Displays analytics, charts, and overview of job applications
 */
export function DashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Application[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    accepted: 0,
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  // Load applications and calculate stats
  useEffect(() => {
    loadDashboardData();
    setUpcomingReminders(getUpcomingReminders());
    checkDueReminders();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [appsData, deadlinesData] = await Promise.all([
        getApplications(),
        getUpcomingDeadlines(),
      ]);

      setApplications(appsData);
      setUpcomingDeadlines(deadlinesData);

      // Calculate statistics
      const newStats: DashboardStats = {
        total: appsData.length,
        applied: appsData.filter((app) => app.status === "Applied").length,
        interview: appsData.filter((app) => app.status === "Interview").length,
        offer: appsData.filter((app) => app.status === "Offer").length,
        rejected: appsData.filter((app) => app.status === "Rejected").length,
        accepted: appsData.filter((app) => app.status === "Accepted").length,
      };
      setStats(newStats);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load dashboard data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Prepare data for status pie chart
  const statusData = [
    { name: "Applied", value: stats.applied, color: "#3D9970" },
    { name: "Interview", value: stats.interview, color: "#2DD4BF" },
    { name: "Offer", value: stats.offer, color: "#10B981" },
    { name: "Rejected", value: stats.rejected, color: "#EF4444" },
    { name: "Accepted", value: stats.accepted, color: "#06B6D4" },
  ].filter((item) => item.value > 0);

  // Prepare data for weekly applications chart (last 8 weeks)
  const getWeeklyData = () => {
    const weeklyData: Record<string, number> = {};
    const today = new Date();

    // Initialize last 8 weeks
    for (let i = 7; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(today, i));
      const weekLabel = format(weekStart, "MMM dd");
      weeklyData[weekLabel] = 0;
    }

    // Count applications per week
    applications.forEach((app) => {
      const appDate = parseISO(app.created_at);
      const weekStart = startOfWeek(appDate);
      const weekLabel = format(weekStart, "MMM dd");
      if (weeklyData[weekLabel] !== undefined) {
        weeklyData[weekLabel]++;
      }
    });

    return Object.entries(weeklyData).map(([week, count]) => ({ week, count }));
  };

  const weeklyData = getWeeklyData();
  const todayLabel = format(new Date(), "EEEE, MMM d");
  const activePipeline = stats.applied + stats.interview;
  const responseRate =
    stats.total > 0
      ? Math.round(
          ((stats.interview + stats.offer + stats.accepted) / stats.total) * 100
        )
      : 0;
  const nextDeadline = upcomingDeadlines[0];
  const panelClass = "rounded-xl border border-border bg-card shadow-sm";

  // Handle export actions
  const handleExportCSV = () => {
    exportToCSV(
      applications,
      `job-applications-${format(new Date(), "yyyy-MM-dd")}.csv`
    );
    toast({
      title: "Success",
      description: "Applications exported to CSV successfully!",
    });
  };

  const handleExportPDF = () => {
    exportToPDF(
      applications,
      `job-applications-${format(new Date(), "yyyy-MM-dd")}.pdf`
    );
    toast({
      title: "Success",
      description: "Applications exported to PDF successfully!",
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-medium text-primary">{todayLabel}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Welcome back
          </h1>
          <p className="mt-3 text-muted-foreground max-w-xl">
            Track your progress, manage deadlines, and land your next
            opportunity.
          </p>

          {/* Quick Stats */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-muted/30 p-4 card-hover">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                In pipeline
              </p>
              <p className="mt-2 text-3xl font-bold text-primary">
                {activePipeline}
              </p>
              <span className="text-xs text-muted-foreground">
                Active applications
              </span>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-4 card-hover">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Total tracked
              </p>
              <p className="mt-2 text-3xl font-bold">{stats.total}</p>
              <span className="text-xs text-muted-foreground">
                All applications
              </span>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-4 card-hover">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Response rate
              </p>
              <p className="mt-2 text-3xl font-bold text-accent">
                {responseRate}%
              </p>
              <span className="text-xs text-muted-foreground">
                Interview conversion
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              onClick={() => navigate("/applications/new")}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              New Application
            </Button>
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button onClick={handleExportPDF} variant="ghost" className="gap-2">
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Sidebar - Next Checkpoints */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Next checkpoints</h2>
              <Bell className="h-5 w-5 text-primary" />
            </div>
            <div className="mt-4 space-y-4">
              {nextDeadline ? (
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Next deadline
                  </p>
                  <p className="mt-1 font-semibold">{nextDeadline.job_title}</p>
                  <p className="text-sm text-muted-foreground">
                    {nextDeadline.company_name}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-sm text-primary">
                    <Clock className="h-4 w-4" />
                    {nextDeadline.deadline
                      ? formatDate(nextDeadline.deadline)
                      : "Date TBC"}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  No deadlines on the radar. Consider scheduling a follow-up.
                </div>
              )}
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Reminders
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {upcomingReminders.length}
                </p>
                <p className="text-xs text-muted-foreground">
                  Due within 3 days
                </p>
              </div>
            </div>
          </div>

          {/* Goals Widget */}
          <GoalsWidget applications={applications} />
        </div>
      </section>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className={`${panelClass} card-hover`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Applications
            </CardTitle>
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Briefcase className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All job applications
            </p>
          </CardContent>
        </Card>

        <Card className={`${panelClass} card-hover`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <div className="h-9 w-9 rounded-lg bg-accent/20 flex items-center justify-center">
              <Clock className="h-4 w-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">
              {stats.applied + stats.interview}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Applied & Interview stages
            </p>
          </CardContent>
        </Card>

        <Card className={`${panelClass} card-hover`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Offers Received
            </CardTitle>
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.offer}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting your decision
            </p>
          </CardContent>
        </Card>

        <Card className={`${panelClass} card-hover`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{responseRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Interview conversion rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Applications by Status */}
        <Card className={panelClass}>
          <CardHeader>
            <CardTitle className="text-lg">Applications by Status</CardTitle>
            <CardDescription>Distribution of your applications</CardDescription>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    innerRadius={60}
                    fill="hsl(162 63% 41%)"
                    stroke="hsl(0 0% 100%)"
                    strokeWidth={3}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                No applications yet. Start adding your job applications!
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Applications */}
        <Card className={panelClass}>
          <CardHeader>
            <CardTitle className="text-lg">Weekly Applications</CardTitle>
            <CardDescription>
              Applications submitted per week (last 8 weeks)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(0 0% 90%)"
                  vertical={false}
                />
                <XAxis
                  dataKey="week"
                  tick={{ fill: "hsl(0 0% 45%)", fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "hsl(0 0% 45%)", fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid hsl(0 0% 90%)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    backgroundColor: "hsl(0 0% 100%)",
                  }}
                />
                <Bar
                  dataKey="count"
                  fill="hsl(162 63% 41%)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Reminders */}
      {upcomingReminders.length > 0 && (
        <Card className={panelClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="h-5 w-5 text-primary" />
              Upcoming Reminders
            </CardTitle>
            <CardDescription>Follow-ups due in the next 3 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingReminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-start justify-between p-3 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">
                      {reminder.companyName}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {reminder.jobTitle}
                    </p>
                    <p className="text-sm mt-1">{reminder.message}</p>
                  </div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="mr-1 h-3 w-3" />
                    {formatDate(reminder.dueDate)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Deadlines */}
      <Card className={panelClass}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Deadlines
          </CardTitle>
          <CardDescription>
            Applications with approaching deadlines
          </CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingDeadlines.length > 0 ? (
            <div className="space-y-4">
              {upcomingDeadlines.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/applications/${app.id}`)}
                >
                  <div className="flex-1">
                    <h3 className="font-semibold">{app.job_title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {app.company_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 mt-2 sm:mt-0">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="mr-1 h-4 w-4" />
                      {app.deadline && formatDate(app.deadline)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No upcoming deadlines
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card className={panelClass}>
        <CardHeader>
          <CardTitle>Recent Applications</CardTitle>
          <CardDescription>
            Your most recently added applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {applications.length > 0 ? (
            <div className="space-y-4">
              {applications.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/applications/${app.id}`)}
                >
                  <div className="flex-1">
                    <h3 className="font-semibold">{app.job_title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {app.company_name}
                    </p>
                    {app.salary && (
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(app.salary)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4 mt-2 sm:mt-0">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(app.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">
                No applications yet
              </h3>
              <p className="text-muted-foreground mt-2">
                Start by adding your first job application!
              </p>
              <Button
                onClick={() => navigate("/applications/new")}
                className="mt-4"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Application
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
