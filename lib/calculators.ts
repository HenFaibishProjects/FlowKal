export function bounded(value: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;
}

export const timeFields = [
  { key: "people", label: "כמה עובדים מבצעים את העבודה?", max: 10000, step: 1, initial: 2 },
  { key: "hours", label: "שעות עבודה ידנית בשבוע לעובד", max: 168, step: 0.5, initial: 8 },
  { key: "value", label: "ערך שעת עבודה (₪)", max: 100000, step: 1, initial: 100 },
  { key: "efficiency", label: "שיעור הזמן שאפשר לפנות (%)", max: 100, step: 1, initial: 65 },
  { key: "investment", label: "השקעה חד פעמית (₪)", max: 10000000, step: 1, initial: 0 },
  { key: "cost", label: "עלות חודשית (₪)", max: 10000000, step: 1, initial: 0 },
] as const;

export const revenueFields = [
  { key: "leads", label: "כמה פניות נכנסות בחודש?", max: 1000000, step: 1, initial: 100 },
  { key: "untreated", label: "שיעור הפניות שנשארות בלי טיפול (%)", max: 100, step: 1, initial: 20 },
  { key: "close", label: "שיעור סגירה משוער (%)", max: 100, step: 1, initial: 25 },
  { key: "average", label: "הכנסה ממוצעת לעסקה (₪)", max: 10000000, step: 1, initial: 800 },
  { key: "recovery", label: "שיעור הפניות שאפשר להחזיר לטיפול (%)", max: 100, step: 1, initial: 60 },
] as const;

type TimeInputs = Record<(typeof timeFields)[number]["key"], number>;
type RevenueInputs = Record<(typeof revenueFields)[number]["key"], number>;

export function calculateTime(input: TimeInputs) {
  const [people, hours, value, efficiency, investment, cost] = timeFields.map(
    ({ key, max }) => bounded(input[key], max),
  );
  const monthlyHours = people * hours * 52 / 12;
  const savedHours = monthlyHours * efficiency / 100;
  const monthlyValue = savedHours * value;
  const netMonthly = monthlyValue - cost;
  return {
    monthlyHours,
    savedHours,
    remainingHours: monthlyHours - savedHours,
    monthlyValue,
    yearlyValue: monthlyValue * 12,
    yearlyDays: savedHours * 12 / 8,
    netMonthly,
    payback: netMonthly > 0 ? investment / netMonthly : null,
    firstYearNet: netMonthly * 12 - investment,
  };
}

export function calculateRevenue(input: RevenueInputs) {
  const [leads, untreated, close, average, recovery] = revenueFields.map(
    ({ key, max }) => bounded(input[key], max),
  );
  const missed = leads * untreated / 100;
  const recovered = missed * recovery / 100;
  const monthly = recovered * close / 100 * average;
  return { missed, recovered, monthly, yearly: monthly * 12 };
}

export const number = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 1 });
export const shekels = new Intl.NumberFormat("he-IL", {
  style: "currency", currency: "ILS", maximumFractionDigits: 0,
});
