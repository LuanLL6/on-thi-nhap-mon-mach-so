import { useCallback, useEffect, useState } from 'react';
import type { ExamAttemptRecord, ProgressState } from '../data/types';

const STORAGE_KEY = 'ph002_mach_so_quiz_v1';

const DEFAULT_STATE: ProgressState = {
  answers: {},
  flaggedIds: [],
  examHistory: [],
  theme: 'light',
};

function loadInitialState(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      flaggedIds: Array.isArray(parsed.flaggedIds) ? parsed.flaggedIds : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useQuizProgress() {
  const [state, setState] = useState<ProgressState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage (chế độ ẩn danh nghiêm ngặt)
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const recordAnswer = useCallback(
    (questionId: string, selectedIndex: number, isCorrect: boolean) => {
      setState((prev) => {
        const old = prev.answers[questionId];
        return {
          ...prev,
          answers: {
            ...prev.answers,
            [questionId]: {
              selectedIndex,
              isCorrect,
              answeredAt: Date.now(),
              wrongCount: (old?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
            },
          },
        };
      });
    },
    [],
  );

  const toggleFlag = useCallback((questionId: string) => {
    setState((prev) => {
      const exists = prev.flaggedIds.includes(questionId);
      return {
        ...prev,
        flaggedIds: exists
          ? prev.flaggedIds.filter((id) => id !== questionId)
          : [...prev.flaggedIds, questionId],
      };
    });
  }, []);

  const addExamAttempt = useCallback((attempt: ExamAttemptRecord) => {
    setState((prev) => ({
      ...prev,
      examHistory: [attempt, ...prev.examHistory].slice(0, 30),
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      theme: prev.theme,
    }));
  }, []);

  const exportProgressJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ph002-tien-do-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importProgressJson = useCallback((rawText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawText) as Partial<ProgressState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, message: 'Tệp sao lưu không đúng cấu trúc.' };
      }
      setState({
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        flaggedIds: Array.isArray(parsed.flaggedIds) ? parsed.flaggedIds : [],
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
      });
      return { ok: true, message: 'Đã khôi phục tiến độ ôn tập thành công.' };
    } catch {
      return { ok: false, message: 'Không đọc được tệp JSON. Vui lòng kiểm tra lại tệp.' };
    }
  }, []);

  return {
    state,
    recordAnswer,
    toggleFlag,
    addExamAttempt,
    toggleTheme,
    resetProgress,
    exportProgressJson,
    importProgressJson,
  };
}
