import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Target,
  Trophy,
  Flame,
  Settings,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";
import {
  getCurrentGoal,
  setGoal,
  calculateGoalProgress,
  calculateStreak,
} from "@/services/goalsService";
import type { Application, ApplicationGoal } from "@/types";

interface GoalsWidgetProps {
  applications: Application[];
  onGoalUpdate?: () => void;
}

export function GoalsWidget({ applications, onGoalUpdate }: GoalsWidgetProps) {
  const [weeklyGoal, setWeeklyGoal] = useState<ApplicationGoal | null>(null);
  const [monthlyGoal, setMonthlyGoal] = useState<ApplicationGoal | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newWeeklyTarget, setNewWeeklyTarget] = useState("5");
  const [newMonthlyTarget, setNewMonthlyTarget] = useState("20");
  const [activeTab, setActiveTab] = useState<"weekly" | "monthly">("weekly");

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = () => {
    setWeeklyGoal(getCurrentGoal("weekly"));
    setMonthlyGoal(getCurrentGoal("monthly"));
  };

  const handleSaveGoals = () => {
    if (newWeeklyTarget && parseInt(newWeeklyTarget) > 0) {
      setGoal("weekly", parseInt(newWeeklyTarget));
    }
    if (newMonthlyTarget && parseInt(newMonthlyTarget) > 0) {
      setGoal("monthly", parseInt(newMonthlyTarget));
    }
    loadGoals();
    setDialogOpen(false);
    onGoalUpdate?.();
  };

  const weeklyProgress = weeklyGoal
    ? calculateGoalProgress(weeklyGoal, applications)
    : null;
  const monthlyProgress = monthlyGoal
    ? calculateGoalProgress(monthlyGoal, applications)
    : null;

  const streaks = calculateStreak(applications);
  const currentProgress =
    activeTab === "weekly" ? weeklyProgress : monthlyProgress;

  const getDaysRemaining = (goal: ApplicationGoal | null) => {
    if (!goal) return 0;
    const end = parseISO(goal.endDate);
    const now = new Date();
    return Math.max(0, differenceInDays(end, now));
  };

  const getMotivationalMessage = (
    progress: { current: number; target: number; percentage: number } | null
  ) => {
    if (!progress) return "Set a goal to start tracking!";
    if (progress.percentage >= 100) return "Goal achieved! Amazing work!";
    if (progress.percentage >= 75) return "Almost there! Keep pushing!";
    if (progress.percentage >= 50) return "Halfway there! You got this!";
    if (progress.percentage >= 25) return "Good start! Keep the momentum!";
    return "Every application counts!";
  };

  return (
    <Card className="rounded-2xl border border-border bg-card shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="text-lg">Application Goals</CardTitle>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Set Application Goals</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-3">
                  <Label
                    htmlFor="weekly-goal"
                    className="flex items-center gap-2"
                  >
                    <Calendar className="h-4 w-4 text-primary" />
                    Weekly Goal
                  </Label>
                  <Input
                    id="weekly-goal"
                    type="number"
                    min="1"
                    max="50"
                    value={newWeeklyTarget}
                    onChange={(e) => setNewWeeklyTarget(e.target.value)}
                    placeholder="e.g., 5"
                  />
                  <p className="text-xs text-muted-foreground">
                    Applications to submit per week
                  </p>
                </div>
                <div className="space-y-3">
                  <Label
                    htmlFor="monthly-goal"
                    className="flex items-center gap-2"
                  >
                    <TrendingUp className="h-4 w-4 text-accent" />
                    Monthly Goal
                  </Label>
                  <Input
                    id="monthly-goal"
                    type="number"
                    min="1"
                    max="200"
                    value={newMonthlyTarget}
                    onChange={(e) => setNewMonthlyTarget(e.target.value)}
                    placeholder="e.g., 20"
                  />
                  <p className="text-xs text-muted-foreground">
                    Applications to submit per month
                  </p>
                </div>
                <Button onClick={handleSaveGoals} className="w-full">
                  Save Goals
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tabs for Weekly/Monthly */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "weekly" | "monthly")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="weekly" className="text-sm">
              Weekly
            </TabsTrigger>
            <TabsTrigger value="monthly" className="text-sm">
              Monthly
            </TabsTrigger>
          </TabsList>

          <TabsContent value="weekly" className="mt-4 space-y-4">
            {weeklyProgress ? (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {weeklyProgress.current} / {weeklyProgress.target}{" "}
                      applications
                    </span>
                    <span
                      className={`font-bold ${
                        weeklyProgress.percentage >= 100
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {weeklyProgress.percentage}%
                    </span>
                  </div>
                  <Progress value={weeklyProgress.percentage} className="h-3" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{getMotivationalMessage(weeklyProgress)}</span>
                    <span>{getDaysRemaining(weeklyGoal)} days left</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-3">
                  No weekly goal set
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDialogOpen(true)}
                >
                  Set Weekly Goal
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="monthly" className="mt-4 space-y-4">
            {monthlyProgress ? (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {monthlyProgress.current} / {monthlyProgress.target}{" "}
                      applications
                    </span>
                    <span
                      className={`font-bold ${
                        monthlyProgress.percentage >= 100
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {monthlyProgress.percentage}%
                    </span>
                  </div>
                  <Progress
                    value={monthlyProgress.percentage}
                    className="h-3"
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{getMotivationalMessage(monthlyProgress)}</span>
                    <span>{getDaysRemaining(monthlyGoal)} days left</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-3">
                  No monthly goal set
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDialogOpen(true)}
                >
                  Set Monthly Goal
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Streaks Section */}
        {(streaks.weekly > 0 || streaks.monthly > 0) && (
          <div className="pt-3 border-t border-border">
            <div className="flex items-center gap-4">
              {streaks.weekly > 0 && (
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Flame className="h-4 w-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {streaks.weekly} week streak
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Weekly goals met
                    </p>
                  </div>
                </div>
              )}
              {streaks.monthly > 0 && (
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <Trophy className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {streaks.monthly} month streak
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Monthly goals met
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick add CTA when goal exists but progress is low */}
        {currentProgress && currentProgress.percentage < 100 && (
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-sm"
              onClick={() => (window.location.href = "/applications/new")}
            >
              <Target className="h-4 w-4 mr-2" />
              Add Application
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
