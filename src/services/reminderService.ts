import type { Reminder } from "@/types";

const STORAGE_KEY = "job-tracker-reminders";

/**
 * Reminder Service
 * Manages follow-up reminders using localStorage and browser notifications
 */

export function getReminders(): Reminder[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveReminders(reminders: Reminder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
}

export function createReminder(
  applicationId: string,
  companyName: string,
  jobTitle: string,
  message: string,
  dueDate: string
): Reminder {
  const reminder: Reminder = {
    id: crypto.randomUUID(),
    applicationId,
    companyName,
    jobTitle,
    message,
    dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  const reminders = getReminders();
  reminders.push(reminder);
  saveReminders(reminders);
  scheduleNotification(reminder);
  return reminder;
}

export function completeReminder(id: string) {
  const reminders = getReminders();
  const updated = reminders.map((r) =>
    r.id === id ? { ...r, completed: true } : r
  );
  saveReminders(updated);
}

export function deleteReminder(id: string) {
  const reminders = getReminders();
  saveReminders(reminders.filter((r) => r.id !== id));
}

export function getApplicationReminders(applicationId: string): Reminder[] {
  return getReminders().filter((r) => r.applicationId === applicationId);
}

export function getPendingReminders(): Reminder[] {
  const now = new Date().getTime();
  return getReminders().filter(
    (r) => !r.completed && new Date(r.dueDate).getTime() <= now
  );
}

export function getUpcomingReminders(): Reminder[] {
  const now = new Date().getTime();
  const threeDays = 3 * 24 * 60 * 60 * 1000;
  return getReminders().filter(
    (r) =>
      !r.completed &&
      new Date(r.dueDate).getTime() > now &&
      new Date(r.dueDate).getTime() <= now + threeDays
  );
}

function scheduleNotification(reminder: Reminder) {
  if ("Notification" in window && Notification.permission === "granted") {
    const due = new Date(reminder.dueDate).getTime();
    const now = Date.now();
    const delay = due - now;
    if (delay > 0 && delay < 24 * 60 * 60 * 1000) {
      setTimeout(() => {
        new Notification(`Follow-up: ${reminder.companyName}`, {
          body: reminder.message,
          icon: "/favicon.ico",
        });
      }, delay);
    }
  }
}

export async function requestNotificationPermission() {
  if ("Notification" in window && Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

export function checkDueReminders() {
  const pending = getPendingReminders();
  if (
    pending.length > 0 &&
    "Notification" in window &&
    Notification.permission === "granted"
  ) {
    pending.forEach((r) => {
      new Notification(`Follow-up: ${r.companyName}`, {
        body: r.message,
        icon: "/favicon.ico",
      });
    });
  }
  return pending;
}
