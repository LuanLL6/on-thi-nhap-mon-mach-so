import { CHAPTER5_QUESTIONS } from './chapter5';
import { CHAPTER6_QUESTIONS } from './chapter6';
import { EXAM_SETS, FINAL_EXAM_QUESTIONS } from './finalExams';
import type { QuizQuestion } from '../types';

export { EXAM_SETS, FINAL_EXAM_QUESTIONS, CHAPTER5_QUESTIONS, CHAPTER6_QUESTIONS };

export const ALL_QUESTIONS: QuizQuestion[] = [
  ...FINAL_EXAM_QUESTIONS,
  ...CHAPTER5_QUESTIONS,
  ...CHAPTER6_QUESTIONS,
];

export const ALL_TOPICS: string[] = Array.from(
  new Set(ALL_QUESTIONS.map((q) => q.topic)),
);

export const CHAPTER_LABELS: Record<'all' | 'ch5' | 'ch6', string> = {
  all: 'Tất cả chuyên đề',
  ch5: 'Chương 5 — Mạch tổ hợp',
  ch6: 'Chương 6 — Mạch tuần tự',
};

export const SOURCE_LABELS: Record<
  'all' | 'final_exam_yt' | 'slide_ch5' | 'slide_ch6' | 'video_ch5_ch6',
  string
> = {
  all: 'Tất cả nguồn',
  final_exam_yt: 'Đề thi cuối kỳ (YouTube)',
  slide_ch5: 'Slide & đề cương Chương 5',
  slide_ch6: 'Slide & đề cương Chương 6',
  video_ch5_ch6: 'Video bài giảng Ch5–6',
};

export const DIFFICULTY_LABELS: Record<'all' | 'easy' | 'medium' | 'hard', string> = {
  all: 'Mọi mức độ',
  easy: 'Cơ bản',
  medium: 'Trung bình',
  hard: 'Vận dụng',
};
