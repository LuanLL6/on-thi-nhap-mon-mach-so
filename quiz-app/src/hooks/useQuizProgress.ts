import { useCallback, useEffect, useState } from 'react';
import type { ExamAttemptRecord, LearnProgress, ProgressState } from '../data/types';
import { computeUnlockedBadges } from '../utils/circuitSim';

const STORAGE_KEY = 'ph002_mach_so_quiz_v1';

const DEFAULT_LEARN: LearnProgress = {
  xp: 0,
  bestStreak: 0,
  labMissionsDone: [],
  completedStages: {},
  unlockedBadges: [],
};

const DEFAULT_STATE: ProgressState = {
  answers: {},
  flaggedIds: [],
  examHistory: [],
  theme: 'light',
  soundEnabled: true,
  learn: DEFAULT_LEARN,
};

function normalizeLearn(raw: unknown): LearnProgress {
  if (!raw || typeof raw !== 'object') return DEFAULT_LEARN;
  const r = raw as Partial<LearnProgress>;
  return {
    xp: typeof r.xp === 'number' && Number.isFinite(r.xp) ? Math.max(0, r.xp) : 0,
    bestStreak:
      typeof r.bestStreak === 'number' && Number.isFinite(r.bestStreak)
        ? Math.max(0, r.bestStreak)
        : 0,
    labMissionsDone: Array.isArray(r.labMissionsDone) ? r.labMissionsDone : [],
    completedStages:
      r.completedStages && typeof r.completedStages === 'object' ? r.completedStages : {},
    unlockedBadges: Array.isArray(r.unlockedBadges) ? r.unlockedBadges : [],
  };
}

function loadInitialState(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const examHistory = Array.isArray(parsed.examHistory) ? parsed.examHistory : [];
    const learn = normalizeLearn(parsed.learn);
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      flaggedIds: Array.isArray(parsed.flaggedIds) ? parsed.flaggedIds : [],
      examHistory,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      soundEnabled: parsed.soundEnabled !== false,
      learn: {
        ...learn,
        unlockedBadges: computeUnlockedBadges(learn, examHistory.length),
      },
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
    setState((prev) => {
      const nextHistory = [attempt, ...prev.examHistory].slice(0, 30);
      return {
        ...prev,
        examHistory: nextHistory,
        learn: {
          ...prev.learn,
          unlockedBadges: computeUnlockedBadges(prev.learn, nextHistory.length),
        },
      };
    });
  }, []);

  const recordStageCompletion = useCallback(
    (payload: {
      stageId: string;
      earnedXp: number;
      accuracy: number;
      stars: 1 | 2 | 3;
      maxStreak: number;
      completedLabMissionIds: string[];
    }): string[] => {
      const existingNow = state.learn.completedStages[payload.stageId];
      const previewLearn: LearnProgress = {
        xp: state.learn.xp + payload.earnedXp,
        bestStreak: Math.max(state.learn.bestStreak, payload.maxStreak),
        labMissionsDone: Array.from(
          new Set([...state.learn.labMissionsDone, ...payload.completedLabMissionIds]),
        ),
        completedStages: {
          ...state.learn.completedStages,
          [payload.stageId]: {
            completedAt: Date.now(),
            bestAccuracy: Math.max(existingNow?.bestAccuracy ?? 0, payload.accuracy),
            stars: Math.max(existingNow?.stars ?? 0, payload.stars) as 1 | 2 | 3,
            runs: (existingNow?.runs ?? 0) + 1,
          },
        },
        unlockedBadges: state.learn.unlockedBadges,
      };
      const previewBadges = computeUnlockedBadges(previewLearn, state.examHistory.length);
      const newlyUnlocked = previewBadges.filter((b) => !state.learn.unlockedBadges.includes(b));

      setState((prev) => {
        const existing = prev.learn.completedStages[payload.stageId];
        const mergedMissions = Array.from(
          new Set([...prev.learn.labMissionsDone, ...payload.completedLabMissionIds]),
        );
        const draftLearn: LearnProgress = {
          xp: prev.learn.xp + payload.earnedXp,
          bestStreak: Math.max(prev.learn.bestStreak, payload.maxStreak),
          labMissionsDone: mergedMissions,
          completedStages: {
            ...prev.learn.completedStages,
            [payload.stageId]: {
              completedAt: Date.now(),
              bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, payload.accuracy),
              stars: Math.max(existing?.stars ?? 0, payload.stars) as 1 | 2 | 3,
              runs: (existing?.runs ?? 0) + 1,
            },
          },
          unlockedBadges: prev.learn.unlockedBadges,
        };
        return {
          ...prev,
          learn: {
            ...draftLearn,
            unlockedBadges: computeUnlockedBadges(draftLearn, prev.examHistory.length),
          },
        };
      });
      return newlyUnlocked;
    },
    [state.learn, state.examHistory.length],
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      theme: prev.theme,
      soundEnabled: prev.soundEnabled,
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
      const examHistory = Array.isArray(parsed.examHistory) ? parsed.examHistory : [];
      const learn = normalizeLearn(parsed.learn);
      setState({
        answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
        flaggedIds: Array.isArray(parsed.flaggedIds) ? parsed.flaggedIds : [],
        examHistory,
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        soundEnabled: parsed.soundEnabled !== false,
        learn: {
          ...learn,
          unlockedBadges: computeUnlockedBadges(learn, examHistory.length),
        },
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
    recordStageCompletion,
    toggleTheme,
    toggleSound,
    resetProgress,
    exportProgressJson,
    importProgressJson,
  };
}
