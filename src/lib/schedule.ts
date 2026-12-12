/** Next daily scan: 06:00 Africa/Algiers (UTC+1, no DST) = 05:00 UTC. */
export function nextDailyScan(now: Date = new Date()): Date {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 5, 0, 0));
  if (next.getTime() <= now.getTime()) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}
