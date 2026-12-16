/** Byte-based progress and time-left wording for transfers. Pure, so it is easy to test. */

export interface Measured {
  bytes: number;
  size: number;
  status: 'active' | 'done' | 'failed' | string;
}

/** Overall progress by bytes (one big file moves the ring smoothly), 0 to 1. */
export function overallProgress(list: Measured[]): number {
  const total = list.reduce((s, t) => s + Math.max(0, t.size), 0);
  if (total <= 0) return list.length > 0 && list.every((t) => t.status !== 'active') ? 1 : 0;
  const done = list.reduce((s, t) => s + (t.status === 'done' ? Math.max(0, t.size) : Math.min(Math.max(0, t.bytes), Math.max(0, t.size))), 0);
  return Math.min(1, done / total);
}

/** "about 2 min left", "less than a minute left", or null when there is not enough to go on yet. */
export function timeLeft(bytes: number, size: number, seconds: number): string | null {
  if (size <= 0 || bytes <= 0 || seconds < 1 || bytes >= size) return null;
  const rate = bytes / seconds;
  if (rate <= 0) return null;
  const left = (size - bytes) / rate;
  if (left < 60) return 'less than a minute left';
  const min = Math.round(left / 60);
  if (min < 60) return `about ${min} min left`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m === 0 ? `about ${h} h left` : `about ${h} h ${m} min left`;
}
