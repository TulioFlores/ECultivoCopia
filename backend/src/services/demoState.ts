export type DemoState = { until: number; lastAt: number; lastStamp: number; count: number; next: number; wetRequired: boolean; low: number; high: number; water: boolean; npk: boolean };
export function advanceDemo(s: DemoState, humidity: unknown, stamp: number, now: number): number {
  // -3 disarm; -2 stop; -1 wait; 0 water; 1..3 NPK.
  if (now >= s.until || typeof humidity !== 'number' || !Number.isFinite(humidity) || humidity < 0 || humidity > 100) return -3;
  if (!Number.isFinite(stamp) || stamp <= s.lastStamp) return -1;
  s.lastStamp = stamp;
  if (humidity >= s.high) { s.count = 0; s.next = -1; s.wetRequired = false; s.lastAt = now; return -2; }
  if (now - s.lastAt < 4500) return -1;
  s.lastAt = now;
  if (s.wetRequired) return -1;
  if (s.next < 0) {
    s.count = humidity <= s.low ? s.count + 1 : 0;
    if (s.count < 3) return -1;
    s.count = 0; s.next = s.water ? 0 : s.npk ? 1 : -1;
    if (s.next < 0) return -1;
  }
  const action = s.next;
  s.next = action === 0 ? (s.npk ? 1 : -1) : action < 3 ? action + 1 : -1;
  if (s.next < 0) s.wetRequired = true;
  return action;
}
