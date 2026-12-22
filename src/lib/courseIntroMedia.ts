export function courseIntroError(duration: number): string | null {
  if (!Number.isFinite(duration) || duration <= 0) return 'Could not read the video length. Please choose another file.';
  return duration > 60 ? 'Intro video must be 1 minute (60 seconds) or less.' : null;
}