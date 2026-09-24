// Demonstration thresholds, NOT strawberry nutrition targets. Water only.
export const DEMO_RULES = { moistureLow: 20, moistureHigh: 40, nutrientLow: 10, nutrientHigh: 15 };
export type WaterOnlyState = {
  until: number; lastAt: number; lastStamp: number; water: boolean; npk: boolean;
  counts: number[]; demand: boolean[]; pulses: number[]; lastPulse: number[]; cursor: number;
};
export function createWaterOnlyState(water: boolean, npk: boolean, now: number): WaterOnlyState {
  return { until: now + 300000, lastAt: 0, lastStamp: -1, water, npk,
    counts: [0,0,0,0], demand: [false,false,false,false], pulses: [0,0,0,0], lastPulse: [0,0,0,0], cursor: 0 };
}
export function decideWaterOnly(s: WaterOnlyState, readings: unknown[], stamp: number, now: number) {
  if (now >= s.until) return { disarm: true, stop: [0,1,2,3], pulse: -1 };
  if (!Number.isFinite(stamp) || stamp <= s.lastStamp || now - s.lastAt < 4500) return { disarm: false, stop: [], pulse: -1 };
  s.lastStamp = stamp; s.lastAt = now;
  const stop: number[] = [];
  for (let i = 0; i < 4; i++) {
    const value = readings[i];
    const enabled = i === 0 ? s.water : s.npk;
    const valid = typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= (i === 0 ? 100 : 65535);
    const low = i === 0 ? DEMO_RULES.moistureLow : DEMO_RULES.nutrientLow;
    const high = i === 0 ? DEMO_RULES.moistureHigh : DEMO_RULES.nutrientHigh;
    if (!enabled || !valid || (value as number) >= high) {
      s.counts[i] = 0; s.demand[i] = false; stop.push(i); continue;
    }
    s.counts[i] = (value as number) < low ? s.counts[i]! + 1 : 0;
    if (s.counts[i]! >= 3) s.demand[i] = true;
  }
  for (let offset = 0; offset < 4; offset++) {
    const i = (s.cursor + offset) % 4;
    if (s.demand[i] && s.pulses[i]! < (i === 0 ? 10 : 3) && now - s.lastPulse[i]! >= 10000) {
      s.pulses[i]!++; s.lastPulse[i] = now; s.cursor = (i + 1) % 4;
      return { disarm: false, stop, pulse: i };
    }
  }
  return { disarm: false, stop, pulse: -1 };
}
