import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  parseISO,
} from "date-fns";
import type { ApplicationGoal, Application } from "@/types";

const GOALS_STORAGE_KEY = "application_goals";

/**
 * Get all saved goals from localStorage
 */
export function getGoals(): ApplicationGoal[] {
  const stored = localStorage.getItem(GOALS_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

/**
 * Get the current active goal (weekly or monthly)
 */
export function getCurrentGoal(
  type: "weekly" | "monthly"
): ApplicationGoal | null {
  const goals = getGoals();
  const now = new Date();

  return (
    goals.find((goal) => {
      if (goal.type !== type) return false;
      const start = parseISO(goal.startDate);
      const end = parseISO(goal.endDate);
      return isWithinInterval(now, { start, end });
    }) || null
  );
}

/**
 * Create or update a goal
 */
export function setGoal(
  type: "weekly" | "monthly",
  target: number
): ApplicationGoal {
  const goals = getGoals();
  const now = new Date();

  let startDate: Date;
  let endDate: Date;

  if (type === "weekly") {
    startDate = startOfWeek(now, { weekStartsOn: 1 }); // Monday
    endDate = endOfWeek(now, { weekStartsOn: 1 }); // Sunday
  } else {
    startDate = startOfMonth(now);
    endDate = endOfMonth(now);
  }

  // Remove existing goal for this period/type
  const filteredGoals = goals.filter((goal) => {
    if (goal.type !== type) return true;
    const goalStart = parseISO(goal.startDate);
    const goalEnd = parseISO(goal.endDate);
    return !isWithinInterval(now, { start: goalStart, end: goalEnd });
  });

  const newGoal: ApplicationGoal = {
    id: `${type}_${Date.now()}`,
    type,
    target,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    createdAt: now.toISOString(),
  };

  filteredGoals.push(newGoal);
  localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(filteredGoals));

  return newGoal;
}

/**
 * Delete a goal
 */
export function deleteGoal(goalId: string): void {
  const goals = getGoals().filter((g) => g.id !== goalId);
  localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals));
}

/**
 * Calculate progress towards a goal based on applications
 */
export function calculateGoalProgress(
  goal: ApplicationGoal,
  applications: Application[]
): { current: number; target: number; percentage: number } {
  const start = parseISO(goal.startDate);
  const end = parseISO(goal.endDate);

  const applicationsInPeriod = applications.filter((app) => {
    const appDate = parseISO(app.created_at);
    return isWithinInterval(appDate, { start, end });
  });

  const current = applicationsInPeriod.length;
  const percentage =
    goal.target > 0
      ? Math.min(Math.round((current / goal.target) * 100), 100)
      : 0;

  return {
    current,
    target: goal.target,
    percentage,
  };
}

/**
 * Get goal history (past goals)
 */
export function getGoalHistory(): ApplicationGoal[] {
  const goals = getGoals();
  const now = new Date();

  return goals
    .filter((goal) => {
      const end = parseISO(goal.endDate);
      return end < now;
    })
    .sort(
      (a, b) => parseISO(b.endDate).getTime() - parseISO(a.endDate).getTime()
    );
}

/**
 * Get streak - consecutive periods where goal was met
 */
export function calculateStreak(applications: Application[]): {
  weekly: number;
  monthly: number;
} {
  const goals = getGoals();
  const now = new Date();

  let weeklyStreak = 0;
  let monthlyStreak = 0;

  // Calculate weekly streak
  const weeklyGoals = goals
    .filter((g) => g.type === "weekly" && parseISO(g.endDate) < now)
    .sort(
      (a, b) => parseISO(b.endDate).getTime() - parseISO(a.endDate).getTime()
    );

  for (const goal of weeklyGoals) {
    const progress = calculateGoalProgress(goal, applications);
    if (progress.current >= progress.target) {
      weeklyStreak++;
    } else {
      break;
    }
  }

  // Calculate monthly streak
  const monthlyGoals = goals
    .filter((g) => g.type === "monthly" && parseISO(g.endDate) < now)
    .sort(
      (a, b) => parseISO(b.endDate).getTime() - parseISO(a.endDate).getTime()
    );

  for (const goal of monthlyGoals) {
    const progress = calculateGoalProgress(goal, applications);
    if (progress.current >= progress.target) {
      monthlyStreak++;
    } else {
      break;
    }
  }

  return { weekly: weeklyStreak, monthly: monthlyStreak };
}
