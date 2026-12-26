export type QuestionSourceType =
  | 'final_exam_yt'
  | 'slide_ch5'
  | 'slide_ch6'
  | 'video_ch5_ch6';

export type QuestionChapter = 'ch5' | 'ch6';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export type DiagramId =
  | 'ex2526-q1-wave16'
  | 'ex2526-q5-mod14'
  | 'ex2526-q6-addsub'
  | 'ex2526-q9-sync3'
  | 'ex2526-q14-mux-nor'
  | 'ex2223-q1-jksr'
  | 'ex2223-q2-mux2'
  | 'ex2223-q5-dec24'
  | 'ex2223-q6-mod5'
  | 'ex2223-q9-wave-t'
  | 'ex2223-q13-dec-and'
  | 'ex2122-q1-mux4'
  | 'ex2122-q2-mux4-xnor'
  | 'ex2122-q3-ffsr'
  | 'ex2122-q4-ffjk'
  | 'ex2122-q5-dec-and'
  | 'ex2122-q6-sync-t'
  | 'ex2122-q9-wave-jk'
  | 'ex2122-q12-dec38-4opts'
  | 'ex2122-q13-down-mod5'
  | 'ex1920-q9-muxtree'
  | 'ex1920-q11-wave-t'
  | 'ch5-fa-from-ha'
  | 'ch5-74ls85-8bit'
  | 'ch6-sr-latch-nand'
  | 'ch6-async-mod6'
  | 'ch6-piso-register'
  | 'ch6-sync-ex3';

export interface QuestionTable {
  headers: string[];
  rows: string[][];
}

export interface QuizQuestion {
  id: string;
  chapter: QuestionChapter;
  topic: string;
  difficulty: QuestionDifficulty;
  sourceType: QuestionSourceType;
  sourceLabel: string;
  sourceUrl?: string;
  examSetId?: string;
  prompt: string;
  table?: QuestionTable;
  diagramId?: DiagramId;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  keyTakeaway?: string;
}

export interface ExamSet {
  id: string;
  title: string;
  shortTitle: string;
  term: string;
  durationMinutes: number;
  videoUrl: string;
  questionCountLabel: string;
  note?: string;
}

export interface CheatSheetTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface CheatSheetSection {
  id: string;
  title: string;
  chapter: 'ch5' | 'ch6' | 'exam';
  summary?: string;
  formulas?: { label: string; expr: string; note?: string }[];
  tables?: CheatSheetTable[];
  tips?: string[];
}

export interface StudyDocBlock {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: CheatSheetTable;
}

export interface StudyDocItem {
  id: string;
  title: string;
  subtitle: string;
  sources: string[];
  blocks: StudyDocBlock[];
}

export interface AnswerRecord {
  selectedIndex: number;
  isCorrect: boolean;
  answeredAt: number;
  wrongCount: number;
}

export interface ExamAttemptRecord {
  id: string;
  mode: 'official' | 'custom';
  title: string;
  score10: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  completedAt: number;
  wrongIds: string[];
}

export interface ProgressState {
  answers: Record<string, AnswerRecord>;
  flaggedIds: string[];
  examHistory: ExamAttemptRecord[];
  theme: 'light' | 'dark';
}
