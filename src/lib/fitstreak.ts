export const ACTIVITIES = ["Walking", "Cycling", "Sports", "Running", "Yoga", "Workout"] as const;
export type Activity = (typeof ACTIVITIES)[number];

export interface Log {
  id: string;
  date: string; // YYYY-MM-DD
  activity: Activity;
  minutes: number;
  energy: number;
  note: string;
  sample?: boolean;
}

export interface LogInput {
  date: string;
  activity: string;
  minutes: string;
  energy: string;
  note: string;
}

export type LogErrors = Partial<Record<keyof LogInput, string>>;

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + n);
  return toISO(dt);
}

function isValidISO(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
  return toISO(dt) === s;
}

function isActivity(s: string): s is Activity {
  return ACTIVITIES.some((a) => a === s);
}

export function validateLog(
  input: LogInput,
  today: string,
): { ok: true; value: Omit<Log, "id"> } | { ok: false; errors: LogErrors } {
  const errors: LogErrors = {};
  const date = input.date.trim();
  if (!date) errors.date = "Please choose a date.";
  else if (!isValidISO(date)) errors.date = "That date isn't valid.";
  else if (date > today) errors.date = "You can't log an activity in the future.";

  if (!input.activity) errors.activity = "Please choose an activity.";
  else if (!isActivity(input.activity)) errors.activity = "Pick an activity from the list.";

  const min = input.minutes.trim();
  if (!min) errors.minutes = "Please enter the minutes.";
  else if (!/^\d+$/.test(min) || Number(min) <= 0)
    errors.minutes = "Minutes must be a whole number greater than 0.";
  else if (Number(min) > 1440) errors.minutes = "Minutes can't exceed 1440 (one day).";

  const en = Number(input.energy);
  if (!input.energy) errors.energy = "Please rate your energy (1–5).";
  else if (!Number.isInteger(en) || en < 1 || en > 5) errors.energy = "Energy must be 1 to 5.";

  if (input.note.length > 200) errors.note = "Note must be 200 characters or fewer.";

  if (Object.keys(errors).length > 0 || !isActivity(input.activity)) return { ok: false, errors };
  return {
    ok: true,
    value: { date, activity: input.activity, minutes: Number(min), energy: en, note: input.note.trim() },
  };
}

export function weekStats(logs: Log[], today: string) {
  const start = addDays(today, -6);
  const week = logs.filter((l) => l.date >= start && l.date <= today);
  const total = week.reduce((s, l) => s + l.minutes, 0);
  const activeDays = new Set(week.map((l) => l.date)).size;
  const byActivity = ACTIVITIES.map((a) => ({
    activity: a,
    minutes: week.filter((l) => l.activity === a).reduce((s, l) => s + l.minutes, 0),
  }));
  return { total, activeDays, byActivity };
}

/** True when nothing was logged today or in the two days before (3 days). */
export function inactiveFor3Days(logs: Log[], today: string): boolean {
  const start = addDays(today, -2);
  return !logs.some((l) => l.date >= start && l.date <= today);
}

export function goalMessage(total: number, goal: number): { done: boolean; text: string } {
  if (total >= goal) return { done: true, text: `Goal achieved! You hit ${total} of ${goal} minutes this week. 🎉` };
  return { done: false, text: `You're ${goal - total} minutes short of this week's goal.` };
}

export function sampleLogs(today: string): Log[] {
  return [
    { id: "s1", date: today, activity: "Running", minutes: 30, energy: 4, note: "Morning jog around campus", sample: true },
    { id: "s2", date: addDays(today, -1), activity: "Yoga", minutes: 25, energy: 5, note: "Stretch before exams", sample: true },
    { id: "s3", date: addDays(today, -3), activity: "Sports", minutes: 60, energy: 3, note: "Football with friends", sample: true },
    { id: "s4", date: addDays(today, -5), activity: "Cycling", minutes: 40, energy: 4, note: "", sample: true },
  ];
}
