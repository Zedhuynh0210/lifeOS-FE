export const VN_TIME_ZONE = "Asia/Ho_Chi_Minh";

const vnPartsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: VN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function parseDateValue(dateStr?: string | null): Date | null {
  if (!dateStr || !dateStr.trim()) return null;
  const trimmed = dateStr.trim();
  const parsed = new Date(
    trimmed.includes("T") ? trimmed : `${trimmed}T23:59:59+07:00`
  );
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

function getVnParts(date: Date) {
  const parts = vnPartsFormatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: pick("day"),
    month: pick("month"),
    year: pick("year"),
    hour: pick("hour"),
    minute: pick("minute"),
  };
}

/**
 * Returns YYYY-MM-DD in Vietnam timezone (UTC+7 / Asia/Ho_Chi_Minh).
 */
export function getVnDateKey(date: Date): string {
  const { year, month, day } = getVnParts(date);
  return `${year}-${month}-${day}`;
}

/**
 * Formats a Date object as strict dd/MM/yyyy in Vietnam timezone (UTC+7).
 */
export function formatVnDateObj(date: Date): string {
  const { day, month, year } = getVnParts(date);
  return `${day}/${month}/${year}`;
}

/**
 * Converts a date input (YYYY-MM-DD) or ISO string into an ISO string anchored at
 * end-of-day in Vietnam timezone (23:59:59+07:00 -> 16:59:59.000Z),
 * preventing off-by-one day shifts in UTC+7.
 */
export function toVnIsoDeadline(dateStr?: string): string | undefined {
  const parsed = parseDateValue(dateStr);
  return parsed ? parsed.toISOString() : undefined;
}

/**
 * Converts an ISO timestamp or YYYY-MM-DD string to YYYY-MM-DD in Vietnam timezone (UTC+7)
 * for <input type="date" />.
 */
export function toVnDateInputValue(isoOrDate?: string): string {
  if (!isoOrDate || !isoOrDate.trim()) return "";
  const trimmed = isoOrDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return "";
  return getVnDateKey(parsed);
}

/**
 * Formats a task deadline badge strictly as dd/MM/yyyy in Vietnam timezone (UTC+7).
 */
export function formatVnDeadlineBadge(dateStr?: string) {
  const parsed = parseDateValue(dateStr);
  if (!parsed) return null;

  const targetKey = getVnDateKey(parsed);
  const todayKey = getVnDateKey(new Date());

  const [ty, tm, td] = targetKey.split("-").map(Number);
  const [ny, nm, nd] = todayKey.split("-").map(Number);

  const targetUtc = Date.UTC(ty, tm - 1, td);
  const todayUtc = Date.UTC(ny, nm - 1, nd);
  const diffDays = Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));

  const label = formatVnDateObj(parsed);
  if (diffDays < 0) return { label, tone: "overdue" as const, diffDays };
  if (diffDays === 0) return { label, tone: "today" as const, diffDays };
  if (diffDays === 1) return { label, tone: "approaching" as const, diffDays };
  return { label, tone: "upcoming" as const, diffDays };
}

/**
 * Formats a date-time string strictly as HH:mm dd/MM/yyyy in Vietnam timezone (UTC+7).
 */
export function formatVnDateTime(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  const { hour, minute, day, month, year } = getVnParts(parsed);
  return `${hour}:${minute} ${day}/${month}/${year}`;
}

/**
 * Formats a calendar date strictly as dd/MM/yyyy in Vietnam timezone (UTC+7).
 */
export function formatVnDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "";
  return formatVnDateObj(parsed);
}

/**
 * Converts a YYYY-MM-DD date key into dd/MM/yyyy for display in text inputs.
 */
export function formatVnDateKeyToDisplay(dateKey?: string): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey.trim())) return "";
  const [year, month, day] = dateKey.trim().split("-");
  return `${day}/${month}/${year}`;
}

/**
 * Parses a dd/MM/yyyy string into a valid YYYY-MM-DD key, or returns null if invalid.
 */
export function parseVnDateDisplay(display: string): string | null {
  const match = display.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return null;
  }

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
