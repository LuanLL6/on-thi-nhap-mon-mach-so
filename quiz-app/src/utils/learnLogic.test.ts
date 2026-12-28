import { describe, expect, it } from 'vitest';
import { LEARN_BADGES, LEARN_STAGES } from '../data/learnStages';
import { ALL_QUESTIONS } from '../data/questions';
import { findLessonByTopic, THEORY_LESSONS } from '../data/theoryLessons';
import {
  calcComboMultiplier,
  calcStars,
  computeUnlockedBadges,
  evalCompare4,
  evalDecoder24,
  evalFlipFlop,
  evalFullAdder,
  evalMux41,
  evalParity4,
  stepRippleCounter,
  stepShiftRegister,
  stepSyncDemo,
  type Bit,
} from './circuitSim';

describe('Digital circuit simulations', () => {
  it('evaluates Full Adder truth table accurately', () => {
    expect(evalFullAdder(0, 0, 0)).toEqual({ sum: 0, cout: 0, g: 0, p: 0 });
    expect(evalFullAdder(1, 0, 0)).toEqual({ sum: 1, cout: 0, g: 0, p: 1 });
    expect(evalFullAdder(1, 1, 0)).toEqual({ sum: 0, cout: 1, g: 1, p: 1 });
    expect(evalFullAdder(1, 1, 1)).toEqual({ sum: 1, cout: 1, g: 1, p: 1 });
  });

  it('evaluates Decoder 2->4 in active-high and active-low modes', () => {
    expect(evalDecoder24(1, 0, 1, false)).toEqual({
      enabled: true,
      outputs: [0, 0, 1, 0],
      activeIndex: 2,
    });
    expect(evalDecoder24(1, 0, 0, true)).toEqual({
      enabled: true,
      outputs: [1, 1, 0, 1],
      activeIndex: 2,
    });
    expect(evalDecoder24(1, 0, 1, true)).toEqual({
      enabled: false,
      outputs: [1, 1, 1, 1],
      activeIndex: null,
    });
  });

  it('evaluates MUX 4:1 selection', () => {
    expect(evalMux41(0, 0, [1, 0, 1, 0])).toEqual({ selectedIndex: 0, output: 1 });
    expect(evalMux41(1, 0, [0, 0, 1, 0])).toEqual({ selectedIndex: 2, output: 1 });
    expect(evalMux41(1, 1, [0, 0, 1, 0])).toEqual({ selectedIndex: 3, output: 0 });
  });

  it('evaluates 4-bit Parity and 74LS85 Comparator', () => {
    expect(evalParity4([1, 0, 1, 0])).toEqual({ ones: 2, evenParityBit: 0, oddParityBit: 1 });
    expect(evalParity4([1, 1, 1, 0])).toEqual({ ones: 3, evenParityBit: 1, oddParityBit: 0 });
    expect(evalCompare4(7, 5)).toEqual({ gt: 1, eq: 0, lt: 0 });
    expect(evalCompare4(5, 5)).toEqual({ gt: 0, eq: 1, lt: 0 });
    expect(evalCompare4(2, 9)).toEqual({ gt: 0, eq: 0, lt: 1 });
  });

  it('evaluates Flip-Flops including SR forbidden state', () => {
    expect(evalFlipFlop('JK', 0, 1, 1).nextQ).toBe(1);
    expect(evalFlipFlop('JK', 1, 1, 1).nextQ).toBe(0);
    expect(evalFlipFlop('JK', 0, 0, 0).nextQ).toBe(0);
    expect(evalFlipFlop('D', 0, 1, 0).nextQ).toBe(1);
    expect(evalFlipFlop('T', 0, 1, 0).nextQ).toBe(1);
    expect(evalFlipFlop('SR', 1, 1, 1).forbidden).toBe(true);
  });

  it('steps Ripple MOD-6 counter and triggers reset flash at 6', () => {
    expect(stepRippleCounter(4, 6, 'up')).toEqual({ nextValue: 5, hitReset: false, resetState: 5 });
    expect(stepRippleCounter(5, 6, 'up')).toEqual({ nextValue: 0, hitReset: true, resetState: 6 });
    expect(stepRippleCounter(0, 6, 'down')).toEqual({ nextValue: 5, hitReset: true, resetState: 15 });
  });

  it('computes sync demo cycle and T = Q xor Q+', () => {
    const s2 = stepSyncDemo(2);
    expect(s2.currentBits).toEqual([0, 1, 0]);
    expect(s2.nextState).toBe(5);
    expect(s2.nextBits).toEqual([1, 0, 1]);
    expect(s2.tInputs).toEqual([1, 1, 1]);
  });

  it('shifts 0100 sequence into 4-bit register to activate Detect = Q0\'·Q1\'·Q2·Q3\'', () => {
    let q: [Bit, Bit, Bit, Bit] = [0, 0, 0, 0];
    let detect: Bit = 0;
    for (const bit of [0, 1, 0, 0] as Bit[]) {
      const res = stepShiftRegister(q, 'shift', bit, [0, 0, 0, 0]);
      q = res.nextQ;
      detect = res.detect;
    }
    expect(q).toEqual([0, 0, 1, 0]); // Q0=0, Q1=0, Q2=1, Q3=0
    expect(detect).toBe(1);
  });
});

describe('Gamification & stage data integrity', () => {
  it('contains 8 valid stages with unique IDs and real question topics', () => {
    const validTopics = new Set(ALL_QUESTIONS.map((q) => q.topic));
    expect(LEARN_STAGES).toHaveLength(8);
    expect(new Set(LEARN_STAGES.map((s) => s.id)).size).toBe(8);
    expect(LEARN_BADGES).toHaveLength(8);

    for (const st of LEARN_STAGES) {
      expect(validTopics.has(st.practiceTopic)).toBe(true);
      expect(st.steps.length).toBeGreaterThanOrEqual(5);
      const stepIds = st.steps.map((x) => x.id);
      expect(new Set(stepIds).size).toBe(stepIds.length);
      for (const step of st.steps) {
        if (step.kind === 'match') {
          expect(step.pairs.length).toBeGreaterThanOrEqual(4);
          expect(new Set(step.pairs.map((p) => p.id)).size).toBe(step.pairs.length);
        } else if (step.kind === 'table_fill') {
          for (const row of step.rows) {
            expect(row.length).toBe(step.headers.length);
            for (const cell of row) {
              if (cell.blank) {
                expect(cell.answer).toBeDefined();
                expect(step.choices.includes(cell.answer!)).toBe(true);
              }
            }
          }
        } else if (step.kind === 'quick_check') {
          expect(step.options).toHaveLength(4);
          expect([0, 1, 2, 3]).toContain(step.correctIndex);
        }
      }
    }
  });

  it('computes XP multipliers, stars and badge unlocks accurately', () => {
    expect(calcComboMultiplier(0)).toBe(1);
    expect(calcComboMultiplier(3)).toBe(2);
    expect(calcComboMultiplier(5)).toBe(3);
    expect(calcStars(100)).toBe(3);
    expect(calcStars(75)).toBe(2);
    expect(calcStars(40)).toBe(1);

    const badges = computeUnlockedBadges(
      {
        xp: 120,
        bestStreak: 5,
        labMissionsDone: ['a', 'b', 'c', 'd'],
        completedStages: {
          'stage-1-adder': { completedAt: 1, bestAccuracy: 100, stars: 3, runs: 1 },
        },
        unlockedBadges: [],
      },
      1,
    );
    expect(badges).toContain('first-spark');
    expect(badges).toContain('led-engineer');
    expect(badges).toContain('combo-5');
    expect(badges).toContain('perfect-stage');
    expect(badges).toContain('exam-ready');
    expect(badges).not.toContain('ch5-master');
  });

  it('maps every single quiz question to a valid from-scratch theory lesson', () => {
    const stageIds = new Set(LEARN_STAGES.map((s) => s.id));
    expect(THEORY_LESSONS).toHaveLength(8);
    expect(new Set(THEORY_LESSONS.map((l) => l.id)).size).toBe(8);

    const mappedTopics = new Set<string>();
    for (const lesson of THEORY_LESSONS) {
      expect(stageIds.has(lesson.stageId)).toBe(true);
      expect(lesson.introAnalogy.trim().length).toBeGreaterThan(20);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(2);
      expect(lesson.examTraps.length).toBeGreaterThanOrEqual(2);
      for (const t of lesson.topics) mappedTopics.add(t);
    }

    for (const q of ALL_QUESTIONS) {
      expect(mappedTopics.has(q.topic)).toBe(true);
      const found = findLessonByTopic(q.topic);
      expect(found.topics).toContain(q.topic);
    }
  });
});
