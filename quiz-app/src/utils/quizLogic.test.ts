import { describe, expect, it } from 'vitest';
import { DIAGRAM_IDS } from '../components/CircuitDiagrams';
import { ALL_QUESTIONS, EXAM_SETS, FINAL_EXAM_QUESTIONS, CHAPTER5_QUESTIONS, CHAPTER6_QUESTIONS } from '../data/questions';
import {
  computeOverallTopicStats,
  filterQuestions,
  formatDuration,
  keepOriginalOptions,
  scoreExamAttempt,
  shuffleOptionsPreservingAnswer,
  validateQuestionBank,
} from './quizLogic';

describe('Question Bank Integrity', () => {
  it('passes all structural and reference validations', () => {
    const errors = validateQuestionBank(ALL_QUESTIONS, DIAGRAM_IDS);
    expect(errors).toEqual([]);
  });

  it('meets coverage thresholds for final exams, Chapter 5, and Chapter 6', () => {
    expect(FINAL_EXAM_QUESTIONS.length).toBeGreaterThanOrEqual(55);
    expect(CHAPTER5_QUESTIONS.length).toBeGreaterThanOrEqual(35);
    expect(CHAPTER6_QUESTIONS.length).toBeGreaterThanOrEqual(40);
    expect(ALL_QUESTIONS.length).toBeGreaterThanOrEqual(135);
  });

  it('maps every ExamSet to non-empty questions', () => {
    for (const ex of EXAM_SETS) {
      const qs = ALL_QUESTIONS.filter((q) => q.examSetId === ex.id);
      expect(qs.length, `ExamSet ${ex.id} must have questions`).toBeGreaterThanOrEqual(10);
    }
  });
});

describe('Quiz Logic', () => {
  it('preserves correct answer text when shuffling options', () => {
    const q = ALL_QUESTIONS[0];
    const expectedText = q.options[q.correctIndex];
    const shuffled = shuffleOptionsPreservingAnswer(q, () => 0.42);
    expect(shuffled.options[shuffled.correctIndex]).toBe(expectedText);
    expect(shuffled.originalIndices[shuffled.correctIndex]).toBe(q.correctIndex);
  });

  it('scores exams accurately including blank and wrong answers', () => {
    const sample = ALL_QUESTIONS.slice(0, 4).map((q) => keepOriginalOptions(q));
    const selected: Record<string, number> = {
      [sample[0].question.id]: sample[0].correctIndex, // correct
      [sample[1].question.id]: sample[1].correctIndex, // correct
      [sample[2].question.id]: (sample[2].correctIndex + 1) % 4, // wrong
      // sample[3] blank
    };
    const res = scoreExamAttempt(sample, selected);
    expect(res.totalCount).toBe(4);
    expect(res.answeredCount).toBe(3);
    expect(res.correctCount).toBe(2);
    expect(res.wrongCount).toBe(1);
    expect(res.blankCount).toBe(1);
    expect(res.score10).toBe(5);
    expect(res.wrongIds).toEqual([sample[2].question.id, sample[3].question.id]);
  });

  it('filters questions by chapter, status, and keyword', () => {
    const q0 = ALL_QUESTIONS.find((q) => q.chapter === 'ch5')!;
    const answers = {
      [q0.id]: { selectedIndex: (q0.correctIndex + 1) % 4, isCorrect: false, answeredAt: 1, wrongCount: 1 },
    };
    const flagged = new Set([q0.id]);

    const wrong = filterQuestions(
      ALL_QUESTIONS,
      { chapter: 'ch5', topic: 'all', sourceType: 'all', difficulty: 'all', status: 'wrong', search: '' },
      answers,
      flagged,
    );
    expect(wrong.map((q) => q.id)).toEqual([q0.id]);

    const byFlag = filterQuestions(
      ALL_QUESTIONS,
      { chapter: 'all', topic: 'all', sourceType: 'all', difficulty: 'all', status: 'flagged', search: '' },
      answers,
      flagged,
    );
    expect(byFlag.map((q) => q.id)).toEqual([q0.id]);

    const bySearch = filterQuestions(
      ALL_QUESTIONS,
      { chapter: 'all', topic: 'all', sourceType: 'all', difficulty: 'all', status: 'all', search: '74LS85' },
      {},
      new Set(),
    );
    expect(bySearch.length).toBeGreaterThanOrEqual(2);
  });

  it('computes honest topic stats with 0% when unanswered', () => {
    const stats = computeOverallTopicStats(ALL_QUESTIONS, {});
    expect(stats.length).toBeGreaterThanOrEqual(6);
    expect(stats.every((s) => s.answered === 0 && s.accuracy === 0)).toBe(true);
  });

  it('formats durations as MM:SS', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(1500)).toBe('25:00');
  });
});
