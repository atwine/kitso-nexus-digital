import { PUBLIC_HOLIDAYS } from "@/data/publicHolidays";

// Kitso's office hours in Gaborone time, whatever the visitor's own clock says.
const OPENS = 8;
const CLOSES = 17;
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const OFFICE_HOURS = `Monday to Friday, ${OPENS}:00 to ${CLOSES}:00 in Gaborone.`;

// Gaborone is two hours ahead of UTC all year, so a shifted date can be read with the UTC methods.
const GABORONE_OFFSET_MS = 2 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const isWorkingDay = (date: Date) => {
  const day = date.getUTCDay();
  return day >= 1 && day <= 5 && !PUBLIC_HOLIDAYS.has(date.toISOString().slice(0, 10));
};

export type OfficeStatus = { open: boolean; text: string };

const nextOpening = (today: Date) => {
  if (isWorkingDay(today) && today.getUTCHours() < OPENS) return "today";
  let next = new Date(today.getTime() + DAY_MS);
  const opensTomorrow = isWorkingDay(next);
  while (!isWorkingDay(next)) next = new Date(next.getTime() + DAY_MS);
  // On a Sunday, "on Monday" is clearer than "tomorrow".
  return opensTomorrow && today.getUTCDay() !== 0 ? "tomorrow" : `on ${WEEKDAYS[next.getUTCDay()]}`;
};

export const officeStatus = (now: Date): OfficeStatus => {
  const today = new Date(now.getTime() + GABORONE_OFFSET_MS);
  const hour = today.getUTCHours();

  if (isWorkingDay(today) && hour >= OPENS && hour < CLOSES) {
    return { open: true, text: `We're open now, until ${CLOSES}:00 in Gaborone` };
  }
  return { open: false, text: `We're closed now. We open ${nextOpening(today)} at ${OPENS}:00 in Gaborone` };
};
