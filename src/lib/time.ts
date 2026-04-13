const SECOND = 1;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const MAX_DURATION_SECONDS = 20 * MINUTE;

const TIMESTAMP_REGEX = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

export function parseTimestampToSeconds(timestamp: string): number {
  const match = TIMESTAMP_REGEX.exec(timestamp.trim());
  if (!match) {
    throw new Error(`Invalid timestamp format: ${timestamp}`);
  }
  const [, hours, minutes, seconds] = match;
  return Number(hours) * HOUR + Number(minutes) * MINUTE + Number(seconds);
}

export function formatTimestamp(seconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(totalSeconds / HOUR);
  const minutes = Math.floor((totalSeconds % HOUR) / MINUTE);
  const secs = totalSeconds % MINUTE;
  return [hours, minutes, secs].map((value) => value.toString().padStart(2, '0')).join(':');
}

export function calculateDurationSeconds(start: string, end: string): number {
  const startSeconds = parseTimestampToSeconds(start);
  const endSeconds = parseTimestampToSeconds(end);
  const duration = endSeconds - startSeconds;
  if (duration <= 0) {
    throw new Error('End time must be after start time.');
  }
  if (duration > MAX_DURATION_SECONDS) {
    throw new Error('Session duration cannot exceed 20 minutes.');
  }
  return duration;
}

export function clampToWindow(second: number, durationSeconds: number): number {
  return Math.max(0, Math.min(second, durationSeconds));
}

export function autoPadTimestamp(input: string): string {
  const digits = input.replace(/[^0-9]/g, '');
  if (!digits) {
    return '';
  }

  let hours = '00';
  let minutes = '00';
  let seconds = '00';

  if (digits.length <= 2) {
    hours = digits;
  } else if (digits.length <= 4) {
    hours = digits.slice(0, digits.length - 2);
    minutes = digits.slice(-2);
  } else {
    seconds = digits.slice(-2);
    minutes = digits.slice(-4, -2);
    hours = digits.slice(0, digits.length - 4);
  }

  return [padTimeSegment(hours, 23), padTimeSegment(minutes, 59), padTimeSegment(seconds, 59)].join(
    ':'
  );
}

export function secondsBetweenAnchors(
  relativeSeconds: number[],
  durationSeconds: number
): number[] {
  return relativeSeconds
    .filter((value) => value >= 0 && value <= durationSeconds)
    .sort((a, b) => a - b);
}

export function isValidTimestamp(input: string): boolean {
  return TIMESTAMP_REGEX.test(input);
}

export { MAX_DURATION_SECONDS };

function padTimeSegment(segment: string, maxValue: number): string {
  if (!segment) {
    return '00';
  }
  const numeric = Math.min(Number(segment), maxValue);
  return numeric.toString().padStart(2, '0');
}
