import type { LearnProgress } from '../data/types';

export type Bit = 0 | 1;

export function evalFullAdder(x: Bit, y: Bit, cin: Bit): {
  sum: Bit;
  cout: Bit;
  g: Bit;
  p: Bit;
} {
  const s = (x ^ y ^ cin) as Bit;
  const c = ((x & y) | (cin & (x | y))) as Bit;
  return {
    sum: s,
    cout: c,
    g: (x & y) as Bit,
    p: (x | y) as Bit,
  };
}

export function evalDecoder24(
  a: Bit,
  b: Bit,
  en: Bit,
  activeLow: boolean,
): {
  enabled: boolean;
  outputs: [Bit, Bit, Bit, Bit];
  activeIndex: number | null;
} {
  const enabled = activeLow ? en === 0 : en === 1;
  const activeIndex = enabled ? a * 2 + b : null;
  const outputs: [Bit, Bit, Bit, Bit] = activeLow ? [1, 1, 1, 1] : [0, 0, 0, 0];
  if (activeIndex !== null) {
    outputs[activeIndex] = activeLow ? 0 : 1;
  }
  return { enabled, outputs, activeIndex };
}

export function evalMux41(
  s1: Bit,
  s0: Bit,
  inputs: [Bit, Bit, Bit, Bit],
): {
  selectedIndex: number;
  output: Bit;
} {
  const selectedIndex = s1 * 2 + s0;
  return {
    selectedIndex,
    output: inputs[selectedIndex],
  };
}

export function evalParity4(bits: [Bit, Bit, Bit, Bit]): {
  ones: number;
  evenParityBit: Bit;
  oddParityBit: Bit;
} {
  const ones = bits[0] + bits[1] + bits[2] + bits[3];
  const evenParityBit = (ones % 2) as Bit;
  const oddParityBit = ((ones + 1) % 2) as Bit;
  return { ones, evenParityBit, oddParityBit };
}

export function evalCompare4(
  aVal: number,
  bVal: number,
): { gt: Bit; eq: Bit; lt: Bit } {
  return {
    gt: aVal > bVal ? 1 : 0,
    eq: aVal === bVal ? 1 : 0,
    lt: aVal < bVal ? 1 : 0,
  };
}

export type FlipFlopKind = 'JK' | 'D' | 'T' | 'SR';

export function evalFlipFlop(
  type: FlipFlopKind,
  q: Bit,
  inA: Bit,
  inB: Bit,
): {
  nextQ: Bit;
  action: string;
  forbidden?: boolean;
} {
  if (type === 'D') {
    return {
      nextQ: inA,
      action: inA === 1 ? 'Nạp mức 1 (Set)' : 'Nạp mức 0 (Reset)',
    };
  }
  if (type === 'T') {
    return inA === 1
      ? { nextQ: (q ^ 1) as Bit, action: 'Đảo trạng thái (Toggle)' }
      : { nextQ: q, action: 'Giữ nguyên (Hold)' };
  }
  if (type === 'JK') {
    if (inA === 0 && inB === 0) return { nextQ: q, action: 'Giữ nguyên (Hold)' };
    if (inA === 0 && inB === 1) return { nextQ: 0, action: 'Xóa về 0 (Reset)' };
    if (inA === 1 && inB === 0) return { nextQ: 1, action: 'Ghi mức 1 (Set)' };
    return { nextQ: (q ^ 1) as Bit, action: 'Đảo trạng thái (Toggle)' };
  }
  // SR
  if (inA === 0 && inB === 0) return { nextQ: q, action: 'Giữ nguyên (Hold)' };
  if (inA === 0 && inB === 1) return { nextQ: 0, action: 'Xóa về 0 (Reset)' };
  if (inA === 1 && inB === 0) return { nextQ: 1, action: 'Ghi mức 1 (Set)' };
  return { nextQ: 0, action: 'Trạng thái CẤM (S = R = 1)!', forbidden: true };
}

export function stepRippleCounter(
  value: number,
  mod: 5 | 6 | 10 | 16,
  direction: 'up' | 'down',
): {
  nextValue: number;
  hitReset: boolean;
  resetState: number;
} {
  if (direction === 'up') {
    const raw = value + 1;
    if (raw >= mod) {
      return {
        nextValue: 0,
        hitReset: mod < 16,
        resetState: mod < 16 ? mod : 0,
      };
    }
    return { nextValue: raw, hitReset: false, resetState: raw };
  }
  // down
  const raw = value - 1;
  if (raw < 0) {
    return {
      nextValue: mod - 1,
      hitReset: mod < 16,
      resetState: 15,
    };
  }
  return { nextValue: raw, hitReset: false, resetState: raw };
}

export const SYNC_DEMO_CYCLE: readonly number[] = [0, 1, 2, 5, 4, 6];

export function toBits3(val: number): [Bit, Bit, Bit] {
  return [((val >> 2) & 1) as Bit, ((val >> 1) & 1) as Bit, (val & 1) as Bit];
}

export function toBits4(val: number): [Bit, Bit, Bit, Bit] {
  return [
    ((val >> 3) & 1) as Bit,
    ((val >> 2) & 1) as Bit,
    ((val >> 1) & 1) as Bit,
    (val & 1) as Bit,
  ];
}

export function stepSyncDemo(currentState: number): {
  currentBits: [Bit, Bit, Bit];
  nextState: number;
  nextBits: [Bit, Bit, Bit];
  tInputs: [Bit, Bit, Bit];
} {
  const idx = SYNC_DEMO_CYCLE.indexOf(currentState);
  const safeCur = idx >= 0 ? currentState : SYNC_DEMO_CYCLE[0];
  const nextState = idx >= 0 ? SYNC_DEMO_CYCLE[(idx + 1) % SYNC_DEMO_CYCLE.length] : SYNC_DEMO_CYCLE[1];
  const currentBits = toBits3(safeCur);
  const nextBits = toBits3(nextState);
  const tInputs: [Bit, Bit, Bit] = [
    (currentBits[0] ^ nextBits[0]) as Bit,
    (currentBits[1] ^ nextBits[1]) as Bit,
    (currentBits[2] ^ nextBits[2]) as Bit,
  ];
  return { currentBits, nextState, nextBits, tInputs };
}

/**
 * 4-bit shift register: q = [Q0, Q1, Q2, Q3].
 * Shift moves serialIn -> Q0 -> Q1 -> Q2 -> Q3 (bit entering first ends at Q3).
 * Matches exam question CH6-RG-06: Detect = Q0' · Q1' · Q2 · Q3'.
 */
export function stepShiftRegister(
  q: [Bit, Bit, Bit, Bit],
  mode: 'shift' | 'load',
  serialIn: Bit,
  parallelIn: [Bit, Bit, Bit, Bit],
): {
  nextQ: [Bit, Bit, Bit, Bit];
  detect: Bit;
} {
  const nextQ: [Bit, Bit, Bit, Bit] =
    mode === 'load' ? [...parallelIn] : [serialIn, q[0], q[1], q[2]];
  const detect: Bit = nextQ[0] === 0 && nextQ[1] === 0 && nextQ[2] === 1 && nextQ[3] === 0 ? 1 : 0;
  return { nextQ, detect };
}

export function calcComboMultiplier(streak: number): 1 | 2 | 3 {
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function calcStars(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  return 1;
}

const CH5_STAGE_IDS = ['stage-1-adder', 'stage-2-decoder', 'stage-3-mux', 'stage-4-parity'];
const CH6_STAGE_IDS = ['stage-5-ff', 'stage-6-ripple', 'stage-7-sync', 'stage-8-register'];

export function computeUnlockedBadges(learn: LearnProgress, examCount: number): string[] {
  const done = learn.completedStages;
  const doneIds = Object.keys(done);
  const badges: string[] = [];

  if (doneIds.length >= 1) badges.push('first-spark');
  if (CH5_STAGE_IDS.every((id) => Boolean(done[id]))) badges.push('ch5-master');
  if (CH6_STAGE_IDS.every((id) => Boolean(done[id]))) badges.push('ch6-master');
  if (learn.labMissionsDone.length >= 4) badges.push('led-engineer');
  if (learn.bestStreak >= 5) badges.push('combo-5');
  if (Object.values(done).some((c) => c.stars === 3)) badges.push('perfect-stage');
  if (doneIds.length >= 8) badges.push('full-journey');
  if (examCount >= 1) badges.push('exam-ready');

  return badges;
}
