import type {
  AnswerRecord,
  DiagramId,
  QuestionChapter,
  QuestionDifficulty,
  QuestionSourceType,
  QuizQuestion,
} from '../data/types';

export interface QuizFilter {
  chapter: 'all' | QuestionChapter;
  topic: string; // 'all' or exact topic
  sourceType: 'all' | QuestionSourceType;
  difficulty: 'all' | QuestionDifficulty;
  status: 'all' | 'unanswered' | 'wrong' | 'flagged';
  search: string;
}

export interface ShuffledQuestion {
  question: QuizQuestion;
  options: [string, string, string, string];
  /** Maps displayed option index (0..3) -> original option index (0..3) */
  originalIndices: [number, number, number, number];
  /** Displayed correct option index (0..3) */
  correctIndex: number;
}

export interface TopicStat {
  topic: string;
  chapter: QuestionChapter;
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  accuracy: number; // 0..100
}

export function filterQuestions(
  questions: QuizQuestion[],
  filter: QuizFilter,
  answers: Record<string, AnswerRecord>,
  flaggedIds: Set<string>,
): QuizQuestion[] {
  const kw = filter.search.trim().toLowerCase();
  return questions.filter((q) => {
    if (filter.chapter !== 'all' && q.chapter !== filter.chapter) return false;
    if (filter.topic !== 'all' && q.topic !== filter.topic) return false;
    if (filter.sourceType !== 'all' && q.sourceType !== filter.sourceType) return false;
    if (filter.difficulty !== 'all' && q.difficulty !== filter.difficulty) return false;

    const rec = answers[q.id];
    if (filter.status === 'unanswered' && rec) return false;
    if (filter.status === 'wrong' && (!rec || rec.isCorrect)) return false;
    if (filter.status === 'flagged' && !flaggedIds.has(q.id)) return false;

    if (kw) {
      const hay = `${q.prompt} ${q.topic} ${q.sourceLabel} ${q.options.join(' ')}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleOptionsPreservingAnswer(
  question: QuizQuestion,
  rng: () => number = Math.random,
): ShuffledQuestion {
  const idxs = shuffleArray([0, 1, 2, 3], rng) as [number, number, number, number];
  const options = idxs.map((i) => question.options[i]) as [string, string, string, string];
  const correctIndex = idxs.indexOf(question.correctIndex);
  return {
    question,
    options,
    originalIndices: idxs,
    correctIndex,
  };
}

export function keepOriginalOptions(question: QuizQuestion): ShuffledQuestion {
  return {
    question,
    options: [...question.options] as [string, string, string, string],
    originalIndices: [0, 1, 2, 3],
    correctIndex: question.correctIndex,
  };
}

export function scoreExamAttempt(
  items: ShuffledQuestion[],
  selectedByQuestionId: Record<string, number>,
): {
  totalCount: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  score10: number;
  wrongIds: string[];
  topicStats: TopicStat[];
} {
  let answeredCount = 0;
  let correctCount = 0;
  const wrongIds: string[] = [];
  const topicMap = new Map<string, TopicStat>();

  for (const item of items) {
    const q = item.question;
    let st = topicMap.get(q.topic);
    if (!st) {
      st = {
        topic: q.topic,
        chapter: q.chapter,
        total: 0,
        answered: 0,
        correct: 0,
        wrong: 0,
        accuracy: 0,
      };
      topicMap.set(q.topic, st);
    }
    st.total += 1;

    const sel = selectedByQuestionId[q.id];
    if (typeof sel === 'number') {
      answeredCount += 1;
      st.answered += 1;
      if (sel === item.correctIndex) {
        correctCount += 1;
        st.correct += 1;
      } else {
        st.wrong += 1;
        wrongIds.push(q.id);
      }
    } else {
      wrongIds.push(q.id);
    }
  }

  const totalCount = items.length;
  const blankCount = totalCount - answeredCount;
  const wrongCount = answeredCount - correctCount;
  const score10 = totalCount > 0 ? Math.round(((correctCount / totalCount) * 10) * 100) / 100 : 0;

  const topicStats = Array.from(topicMap.values()).map((st) => ({
    ...st,
    accuracy: st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0,
  }));

  return {
    totalCount,
    answeredCount,
    correctCount,
    wrongCount,
    blankCount,
    score10,
    wrongIds,
    topicStats,
  };
}

export function computeOverallTopicStats(
  questions: QuizQuestion[],
  answers: Record<string, AnswerRecord>,
): TopicStat[] {
  const topicMap = new Map<string, TopicStat>();
  for (const q of questions) {
    let st = topicMap.get(q.topic);
    if (!st) {
      st = {
        topic: q.topic,
        chapter: q.chapter,
        total: 0,
        answered: 0,
        correct: 0,
        wrong: 0,
        accuracy: 0,
      };
      topicMap.set(q.topic, st);
    }
    st.total += 1;
    const rec = answers[q.id];
    if (rec) {
      st.answered += 1;
      if (rec.isCorrect) st.correct += 1;
      else st.wrong += 1;
    }
  }
  return Array.from(topicMap.values()).map((st) => ({
    ...st,
    accuracy: st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0,
  }));
}

export function validateQuestionBank(
  questions: QuizQuestion[],
  validDiagramIds: ReadonlySet<string>,
): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const ytRegex = /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{6,}(&t=\d+s)?$/;

  for (const q of questions) {
    if (!q.id.trim()) errors.push('Có câu hỏi thiếu id');
    if (seenIds.has(q.id)) errors.push(`Trùng id câu hỏi: ${q.id}`);
    seenIds.add(q.id);

    if (!q.prompt.trim()) errors.push(`${q.id}: thiếu nội dung prompt`);
    if (q.options.length !== 4) errors.push(`${q.id}: không đủ 4 phương án`);

    const optSet = new Set(q.options.map((o) => o.trim()));
    if (optSet.size !== 4) errors.push(`${q.id}: có phương án trùng nhau`);
    if (q.options.some((o) => !o.trim())) errors.push(`${q.id}: có phương án rỗng`);

    if (![0, 1, 2, 3].includes(q.correctIndex)) {
      errors.push(`${q.id}: correctIndex không hợp lệ (${q.correctIndex})`);
    }
    if (!q.explanation.trim()) errors.push(`${q.id}: thiếu lời giải explanation`);
    if (!q.sourceLabel.trim()) errors.push(`${q.id}: thiếu nhãn nguồn sourceLabel`);

    if (q.diagramId && !validDiagramIds.has(q.diagramId as DiagramId)) {
      errors.push(`${q.id}: diagramId "${q.diagramId}" chưa được vẽ SVG`);
    }
    if (q.sourceUrl && !ytRegex.test(q.sourceUrl)) {
      errors.push(`${q.id}: sourceUrl không đúng định dạng YouTube (${q.sourceUrl})`);
    }
  }

  return errors;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
