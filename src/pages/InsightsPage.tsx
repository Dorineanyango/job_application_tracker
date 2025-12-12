import { useEffect, useMemo, useState } from "react";
import { getApplications } from "@/services/applicationService";
import type { Application } from "@/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  DollarSign,
  TrendingUp,
  TrendingDown,
  MapPin,
  Lightbulb,
  BarChart3,
  TrendingUp as ChartLine,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

export function InsightsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getApplications();
        setApps(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const metrics = useMemo(() => computeMetrics(apps), [apps]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading insights...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-green-600 bg-clip-text text-transparent">
          Insights
        </h1>
        <p className="text-muted-foreground text-lg">
          Data-driven tips from your applications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Metric label="Total" value={metrics.total.toString()} />
            <Metric label="Applied" value={metrics.counts.Applied.toString()} />
            <Metric
              label="Interview"
              value={metrics.counts.Interview.toString()}
            />
            <Metric label="Offer" value={metrics.counts.Offer.toString()} />
            <Metric
              label="Accepted"
              value={metrics.counts.Accepted.toString()}
            />
            <Metric
              label="Rejected"
              value={metrics.counts.Rejected.toString()}
            />
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Timing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Metric
              label="Avg. days since update"
              value={metrics.avgDaysSinceUpdate.toFixed(1)}
            />
            <Metric label="Stale (7+ days)" value={metrics.stale7.toString()} />
            <Metric
              label="Upcoming deadlines"
              value={metrics.upcomingDeadlines.toString()}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-lg bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" /> Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {metrics.suggestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No suggestions right now — great job staying on top!
            </p>
          ) : (
            <ul className="list-disc pl-5 space-y-2">
              {metrics.suggestions.map((s, idx) => (
                <li key={idx} className="text-sm">
                  {s}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {metrics.topCompanies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Companies</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {metrics.topCompanies.map(([name, count]) => (
              <Badge key={name} variant="secondary">
                {name} • {count}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {metrics.trendData.length > 1 && (
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ChartLine className="h-5 w-5 text-primary" /> Applications Over
              Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={metrics.trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#3D9970"
                  name="Applications"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {metrics.statusData.length > 0 && (
        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" /> Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={metrics.statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3D9970" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Salary Analytics Section */}
      {metrics.salaryMetrics.hasData && (
        <>
          <div className="space-y-2 pt-4">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-primary" />
              Salary Analytics
            </h2>
            <p className="text-muted-foreground">
              Insights from {metrics.salaryMetrics.count} applications with
              salary data
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-none shadow-md bg-gradient-to-br from-primary/10 to-transparent">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Average Salary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(metrics.salaryMetrics.average)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Across all applications
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-4 w-4 text-green-500" /> Highest
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(metrics.salaryMetrics.highest)}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate">
                  {metrics.salaryMetrics.highestCompany}
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <TrendingDown className="h-4 w-4 text-amber-500" /> Lowest
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-amber-600">
                  {formatCurrency(metrics.salaryMetrics.lowest)}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate">
                  {metrics.salaryMetrics.lowestCompany}
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Median Salary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(metrics.salaryMetrics.median)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Middle value
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Salary by Status */}
          {metrics.salaryMetrics.byStatus.length > 0 && (
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">
                  💰 Average Salary by Status
                </CardTitle>
                <CardDescription>
                  Compare salary levels across application stages
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={metrics.salaryMetrics.byStatus}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    />
                    <YAxis type="category" dataKey="status" width={80} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Bar
                      dataKey="avgSalary"
                      fill="#3D9970"
                      name="Avg Salary"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Salary Distribution */}
          {metrics.salaryMetrics.distribution.length > 0 && (
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-accent" /> Salary
                  Distribution
                </CardTitle>
                <CardDescription>
                  Number of applications in each salary range
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={metrics.salaryMetrics.distribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="count"
                      fill="#2DD4BF"
                      name="Applications"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Salary by Location */}
          {metrics.salaryMetrics.byLocation.length > 0 && (
            <Card className="border-none shadow-md">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5" /> Salary by Location
                </CardTitle>
                <CardDescription>
                  Average salaries in different locations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {metrics.salaryMetrics.byLocation.map((loc) => (
                    <div
                      key={loc.location}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{loc.count}</Badge>
                        <span className="text-sm font-medium">
                          {loc.location}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-primary">
                        {formatCurrency(loc.avgSalary)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Salary Insights */}
          {metrics.salaryMetrics.insights.length > 0 && (
            <Card className="border-none shadow-lg bg-gradient-to-br from-accent/10 to-primary/5">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-500" /> Salary
                  Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-2">
                  {metrics.salaryMetrics.insights.map((insight, idx) => (
                    <li key={idx} className="text-sm">
                      {insight}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function computeMetrics(apps: Application[]) {
  const counts: Record<string, number> = {
    Applied: 0,
    Interview: 0,
    Offer: 0,
    Accepted: 0,
    Rejected: 0,
  };
  const now = Date.now();
  let sumDaysSinceUpdate = 0;
  let stale7 = 0;
  let upcomingDeadlines = 0;
  const byCompany = new Map<string, number>();
  const byWeek = new Map<string, number>();

  apps.forEach((a) => {
    counts[a.status] = (counts[a.status] || 0) + 1;
    const updated = new Date(a.updated_at || a.created_at).getTime();
    const days = (now - updated) / (1000 * 60 * 60 * 24);
    sumDaysSinceUpdate += days;
    if (days >= 7 && (a.status === "Applied" || a.status === "Interview"))
      stale7 += 1;
    if (a.deadline) {
      const d = new Date(a.deadline).getTime();
      if (d - now >= 0 && d - now <= 3 * 24 * 60 * 60 * 1000)
        upcomingDeadlines += 1;
    }
    if (a.company_name)
      byCompany.set(a.company_name, (byCompany.get(a.company_name) || 0) + 1);

    // Group by week for trend chart
    const created = new Date(a.created_at);
    const weekStart = new Date(created);
    weekStart.setDate(created.getDate() - created.getDay());
    const weekKey = weekStart.toISOString().split("T")[0];
    byWeek.set(weekKey, (byWeek.get(weekKey) || 0) + 1);
  });

  const total = apps.length;
  const avgDaysSinceUpdate = total ? sumDaysSinceUpdate / total : 0;
  const topCompanies = Array.from(byCompany.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const suggestions: string[] = [];
  if (stale7 > 0)
    suggestions.push(
      `Follow up on ${stale7} application(s) not updated in 7+ days.`
    );
  if (upcomingDeadlines > 0)
    suggestions.push(
      `You have ${upcomingDeadlines} upcoming deadline(s) within 3 days — prioritize them.`
    );
  if (counts.Rejected > counts.Offer && counts.Applied >= 5)
    suggestions.push(
      "Consider tailoring your resume/cover letter more closely to job descriptions."
    );
  if (counts.Interview > 0 && counts.Offer === 0)
    suggestions.push(
      "You’re getting interviews — practice mock interviews to improve conversion."
    );
  if (counts.Applied === 0)
    suggestions.push(
      "No applications yet — start by applying to a few roles this week."
    );

  // Trend data for line chart
  const trendData = Array.from(byWeek.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([week, count]) => ({ week: week.slice(5), count }));

  // Status data for bar chart
  const statusData = Object.entries(counts)
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => ({ status, count }));

  // Compute salary metrics
  const salaryMetrics = computeSalaryMetrics(apps);

  return {
    total,
    counts,
    avgDaysSinceUpdate,
    stale7,
    upcomingDeadlines,
    suggestions,
    topCompanies,
    trendData,
    statusData,
    salaryMetrics,
  };
}

function computeSalaryMetrics(apps: Application[]) {
  const appsWithSalary = apps.filter((a) => a.salary && a.salary > 0);

  if (appsWithSalary.length === 0) {
    return {
      hasData: false,
      count: 0,
      average: 0,
      median: 0,
      highest: 0,
      lowest: 0,
      highestCompany: "",
      lowestCompany: "",
      byStatus: [] as { status: string; avgSalary: number; count: number }[],
      byLocation: [] as {
        location: string;
        avgSalary: number;
        count: number;
      }[],
      distribution: [] as { range: string; count: number }[],
      insights: [] as string[],
    };
  }

  const salaryByStatus: Record<string, { total: number; count: number }> = {};
  const salaryByLocation: Record<string, { total: number; count: number }> = {};

  appsWithSalary.forEach((a) => {
    // By status
    if (!salaryByStatus[a.status]) {
      salaryByStatus[a.status] = { total: 0, count: 0 };
    }
    salaryByStatus[a.status].total += a.salary!;
    salaryByStatus[a.status].count += 1;

    // By location
    const location = a.location || "Unknown";
    if (!salaryByLocation[location]) {
      salaryByLocation[location] = { total: 0, count: 0 };
    }
    salaryByLocation[location].total += a.salary!;
    salaryByLocation[location].count += 1;
  });

  const salaries = appsWithSalary.map((a) => a.salary!).sort((a, b) => a - b);
  const count = salaries.length;
  const sum = salaries.reduce((a, b) => a + b, 0);
  const average = Math.round(sum / count);
  const median =
    count % 2 === 0
      ? Math.round((salaries[count / 2 - 1] + salaries[count / 2]) / 2)
      : salaries[Math.floor(count / 2)];

  const highest = salaries[count - 1];
  const lowest = salaries[0];

  const highestApp = appsWithSalary.find((a) => a.salary === highest);
  const lowestApp = appsWithSalary.find((a) => a.salary === lowest);
  const highestCompany = highestApp
    ? `${highestApp.company_name} - ${highestApp.job_title}`
    : "";
  const lowestCompany = lowestApp
    ? `${lowestApp.company_name} - ${lowestApp.job_title}`
    : "";

  // Salary by status
  const byStatus = Object.entries(salaryByStatus)
    .map(([status, data]) => ({
      status,
      avgSalary: Math.round(data.total / data.count),
      count: data.count,
    }))
    .sort((a, b) => b.avgSalary - a.avgSalary);

  // Salary by location (top 6)
  const byLocation = Object.entries(salaryByLocation)
    .map(([location, data]) => ({
      location,
      avgSalary: Math.round(data.total / data.count),
      count: data.count,
    }))
    .sort((a, b) => b.avgSalary - a.avgSalary)
    .slice(0, 6);

  // Salary distribution (ranges)
  const ranges = [
    { min: 0, max: 50000, label: "<$50k" },
    { min: 50000, max: 75000, label: "$50-75k" },
    { min: 75000, max: 100000, label: "$75-100k" },
    { min: 100000, max: 125000, label: "$100-125k" },
    { min: 125000, max: 150000, label: "$125-150k" },
    { min: 150000, max: 200000, label: "$150-200k" },
    { min: 200000, max: Infinity, label: "$200k+" },
  ];

  const distribution = ranges
    .map((range) => ({
      range: range.label,
      count: salaries.filter((s) => s >= range.min && s < range.max).length,
    }))
    .filter((d) => d.count > 0);

  // Generate insights
  const insights: string[] = [];

  const salaryRange = highest - lowest;
  if (salaryRange > 50000) {
    insights.push(
      `Your target salary range spans ${fmtShort(
        salaryRange
      )} - consider narrowing your focus.`
    );
  }

  if (byStatus.length > 1) {
    const offerStatus = byStatus.find((s) => s.status === "Offer");
    const appliedStatus = byStatus.find((s) => s.status === "Applied");
    if (
      offerStatus &&
      appliedStatus &&
      offerStatus.avgSalary < appliedStatus.avgSalary
    ) {
      insights.push(
        `Your offers average ${fmtShort(
          offerStatus.avgSalary
        )}, lower than applied roles. Consider negotiating!`
      );
    }
  }

  if (byLocation.length > 1) {
    const topLocation = byLocation[0];
    insights.push(
      `${topLocation.location} offers the highest average salary at ${fmtShort(
        topLocation.avgSalary
      )}.`
    );
  }

  if (median < average) {
    insights.push(
      `Median salary (${fmtShort(
        median
      )}) is below average - a few high-paying roles pull up your average.`
    );
  }

  const interviewStatus = byStatus.find((s) => s.status === "Interview");
  if (interviewStatus && interviewStatus.avgSalary > average) {
    insights.push(
      `Great news! Interview roles average ${fmtShort(
        interviewStatus.avgSalary
      )} - above your overall average.`
    );
  }

  return {
    hasData: true,
    count,
    average,
    median,
    highest,
    lowest,
    highestCompany,
    lowestCompany,
    byStatus,
    byLocation,
    distribution,
    insights,
  };
}

function fmtShort(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}k`;
  return `$${value}`;
}
