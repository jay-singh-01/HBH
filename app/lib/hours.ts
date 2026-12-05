import { store, type DayKey } from "@content/store";

const DAYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
export const DAY_LABELS: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};
export const WEEK: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** Current day and minutes-since-midnight in India Standard Time (UTC+5:30, no DST). */
export function istNow(date = new Date()) {
  const ist = new Date(date.getTime() + (5.5 * 60 + date.getTimezoneOffset()) * 60_000);
  return { day: DAYS[ist.getDay()]!, minutes: ist.getHours() * 60 + ist.getMinutes(), date: ist };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h! * 60 + m!;
};

/** "21:00" → "9 PM", "09:30" → "9:30 AM" */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
}

export type OpenState =
  { open: true; closes: string; soon: boolean } | { open: false; opens: string };

export function openState(date = new Date()): OpenState {
  const { day, minutes } = istNow(date);
  const today = store.hours[day];
  if (today && minutes >= toMin(today.open) && minutes < toMin(today.close)) {
    return {
      open: true,
      closes: formatTime(today.close),
      soon: toMin(today.close) - minutes <= 45,
    };
  }
  // Find the next opening.
  const idx = DAYS.indexOf(day);
  if (today && minutes < toMin(today.open))
    return { open: false, opens: `today ${formatTime(today.open)}` };
  for (let i = 1; i <= 7; i++) {
    const d = DAYS[(idx + i) % 7]!;
    const h = store.hours[d];
    if (h)
      return {
        open: false,
        opens: `${i === 1 ? "tomorrow" : DAY_LABELS[d]} ${formatTime(h.open)}`,
      };
  }
  return { open: false, opens: "" };
}

export const closedDays = WEEK.filter((d) => !store.hours[d]).map((d) => DAY_LABELS[d]);
