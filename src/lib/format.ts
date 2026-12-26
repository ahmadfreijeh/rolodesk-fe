const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-01-15" → "15 Jan 2026". A plain date: no time zone shift. */
export function formatDate(date: string): string {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}

/** Today in UTC, as YYYY-MM-DD. */
export function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/** "2026-12-26T11:00:00Z" in Asia/Beirut → "26 Dec 2026, 13:00". */
export function formatDateTime(timestamp: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(new Date(timestamp));
}

const creditsFormat = new Intl.NumberFormat("en", {
  maximumFractionDigits: 2,
  useGrouping: false,
});

/** Credits with up to 2 decimals and no trailing zeros: 12.5 → "12.5", 10 → "10". */
export function formatCredits(credits: number): string {
  return creditsFormat.format(credits);
}

/** 300 EUR → "300.00 EUR", 1500 JPY → "1500 JPY". Decimals follow the currency. */
export function formatMoney(amount: number, currency: string): string {
  const digits = new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).resolvedOptions().maximumFractionDigits;
  const number = new Intl.NumberFormat("en", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  }).format(amount);
  return `${number} ${currency}`;
}

/** A call length: 45 → "45 min". */
export function formatMinutes(minutes: number): string {
  return `${minutes} min`;
}

/** Text over `length` characters is cut there, with "…" after it. */
export function truncate(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}
