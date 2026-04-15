/**
 * Calculate working minutes between two times (HH:mm strings).
 */
export function calcWorkingMinutes(checkIn: string, checkOut: string): number {
  const [inH, inM] = checkIn.split(':').map(Number);
  const [outH, outM] = checkOut.split(':').map(Number);
  const inMinutes = inH * 60 + inM;
  const outMinutes = outH * 60 + outM;
  return Math.max(0, outMinutes - inMinutes);
}

/**
 * Check if a check-in time is late given the expected start time.
 */
export function isLate(checkIn: string, expectedStart: string): boolean {
  const [inH, inM] = checkIn.split(':').map(Number);
  const [expH, expM] = expectedStart.split(':').map(Number);
  return inH * 60 + inM > expH * 60 + expM;
}

/**
 * Check if a check-out is early given the expected end time.
 */
export function isEarlyLeave(checkOut: string, expectedEnd: string): boolean {
  const [outH, outM] = checkOut.split(':').map(Number);
  const [expH, expM] = expectedEnd.split(':').map(Number);
  return outH * 60 + outM < expH * 60 + expM;
}

/**
 * Convert minutes to HH:mm string.
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
