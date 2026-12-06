export function validateLiveDetails(startsAt: string, duration: string, now = Date.now()): string | null {
  const start = new Date(startsAt).getTime();
  if (!Number.isFinite(start) || start < now - 5 * 60_000) return 'Choose a current or future start time.';
  const minutes = Number(duration);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 480) return 'Enter a duration between 1 and 480 minutes.';
  return null;
}