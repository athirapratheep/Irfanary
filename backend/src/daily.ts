// Picks the same entry for everyone, all day, without needing a cron job:
// hash today's date string and use it as an index into the sorted list.
export function pickDailyIndex(length: number, date: Date = new Date()): number {
  if (length <= 0) return -1;
  const dayString = date.toISOString().slice(0, 10); // "YYYY-MM-DD"
  let hash = 0;
  for (let i = 0; i < dayString.length; i++) {
    hash = (hash * 31 + dayString.charCodeAt(i)) >>> 0;
  }
  return hash % length;
}
