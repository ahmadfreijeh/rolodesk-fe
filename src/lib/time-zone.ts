const DAY_MS = 24 * 60 * 60 * 1000;

/** How far the zone's clock is ahead of UTC at this moment, in milliseconds. */
function offsetAt(timestamp: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(timestamp);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const local = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return local - timestamp;
}

/**
 * A date and time on the zone's clock, as UTC: "2027-01-05" and "16:00" in
 * Asia/Beirut → "2027-01-05T14:00:00Z". Null when a clock change skips that
 * time. A time that happens twice gives the first one.
 */
export function zonedTimeToUtc(
  date: string,
  time: string,
  timeZone: string,
): string | null {
  const local = Date.parse(`${date}T${time}:00Z`);
  // The offsets on either side of any clock change near this time.
  const offsets = [local - DAY_MS, local + DAY_MS].map((timestamp) =>
    offsetAt(timestamp, timeZone),
  );
  const matches = offsets
    .map((offset) => local - offset)
    .filter((utc) => utc + offsetAt(utc, timeZone) === local);
  if (matches.length === 0) return null;
  return new Date(Math.min(...matches)).toISOString().replace(".000Z", "Z");
}
