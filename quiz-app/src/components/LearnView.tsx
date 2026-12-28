import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  Clock,
  Flame,
  Lightbulb,
  Play,
  Sparkles,
  Star,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { LEARN_BADGES, LEARN_STAGES } from '../data/learnStages';
import { THEORY_LESSONS } from '../data/theoryLessons';
import type {
  InteractiveLabId,
  LearnBadge,
  LearnMatchStep,
  LearnProgress,
  LearnStage,
  LearnStep,
  LearnTableFillStep,
  QuestionChapter,
} from '../data/types';
import { calcComboMultiplier, calcStars } from '../utils/circuitSim';
import { playCorrect, playStageWin, playSwitch, playWrong } from '../utils/soundFx';
import { InteractiveLab, LAB_META } from './InteractiveCircuits';
import { TheoryLessonPanel } from './TheoryLessonPanel';

interface LearnViewProps {
  learn: LearnProgress;
  soundEnabled: boolean;
  onCompleteStage: (payload: {
    stageId: string;
    earnedXp: number;
    accuracy: number;
    stars: 1 | 2 | 3;
    maxStreak: number;
    completedLabMissionIds: string[];
  }) => string[];
  onOpenPracticeTopic: (chapter: QuestionChapter, topic: string) => void;
}

type HubSection = 'path' | 'theory' | 'sandbox' | 'badges';

const BADGE_ICONS: Record<LearnBadge['icon'], React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  cpu: Cpu,
  clock: Clock,
  zap: Zap,
  flame: Flame,
  star: Star,
  trophy: Trophy,
  target: Target,
};

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const LearnView: React.FC<LearnViewProps> = ({
  learn,
  soundEnabled,
  onCompleteStage,
  onOpenPracticeTopic,
}) => {
  const [hubSection, setHubSection] = useState<HubSection>('path');
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string>(THEORY_LESSONS[0].id);
  const [sandboxLab, setSandboxLab] = useState<InteractiveLabId>('full-adder');
  const [summary, setSummary] = useState<{
    stage: LearnStage;
    earnedXp: number;
    accuracy: number;
    stars: 1 | 2 | 3;
    maxStreak: number;
    newBadgeIds: string[];
  } | null>(null);

  const activeStage = useMemo(
    () => LEARN_STAGES.find((s) => s.id === activeStageId) ?? null,
    [activeStageId],
  );

  const nextRecommended = useMemo(
    () => LEARN_STAGES.find((s) => !learn.completedStages[s.id]) ?? LEARN_STAGES[0],
    [learn.completedStages],
  );

  const completedCount = Object.keys(learn.completedStages).length;

  const startStage = (stageId: string) => {
    playSwitch(soundEnabled);
    setSummary(null);
    setActiveStageId(stageId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (summary) {
    const nextIdx = LEARN_STAGES.findIndex((s) => s.id === summary.stage.id) + 1;
    const nextStage = nextIdx < LEARN_STAGES.length ? LEARN_STAGES[nextIdx] : null;
    const newBadges = LEARN_BADGES.filter((b) => summary.newBadgeIds.includes(b.id));
    return (
      <section className="mx-auto max-w-2xl surface rounded-2xl p-6 sm:p-8 text-center space-y-6">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--ok-soft)] text-[var(--ok)] mx-auto">
          <Trophy className="h-9 w-9" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-[var(--text-primary)]">
            Hoàn thành Chặng {summary.stage.order}!
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">{summary.stage.title}</p>
        </div>

        <div className="flex items-center justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`h-8 w-8 ${
                n <= summary.stars
                  ? 'text-[var(--warn)] fill-[var(--warn)]'
                  : 'text-[var(--border-color)]'
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="surface-subtle rounded-xl p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Điểm XP</div>
            <div className="font-mono text-xl font-extrabold text-[var(--accent)]">
              +{summary.earnedXp}
            </div>
          </div>
          <div className="surface-subtle rounded-xl p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Lần đầu đúng</div>
            <div className="font-mono text-xl font-extrabold text-[var(--ok)]">
              {summary.accuracy}%
            </div>
          </div>
          <div className="surface-subtle rounded-xl p-3">
            <div className="text-[11px] text-[var(--text-muted)]">Combo cao nhất</div>
            <div className="font-mono text-xl font-extrabold text-[var(--warn)]">
              {summary.maxStreak}
            </div>
          </div>
        </div>

        {newBadges.length > 0 && (
          <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-4 space-y-2">
            <div className="text-xs font-bold text-[var(--warn)]">Huy hiệu mới mở khóa!</div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {newBadges.map((b) => {
                const Icon = BADGE_ICONS[b.icon];
                return (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--warn)]/40 px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]"
                  >
                    <Icon className="h-4 w-4 text-[var(--warn)]" />
                    {b.title}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {nextStage && (
            <button
              type="button"
              onClick={() => startStage(nextStage.id)}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Sang Chặng {nextStage.order}: {nextStage.shortTitle}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenPracticeTopic(summary.stage.chapter, summary.stage.practiceTopic)}
            className="focus-ring inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            Luyện câu hỏi chủ đề này
          </button>
          <button
            type="button"
            onClick={() => {
              setSummary(null);
              setActiveStageId(null);
            }}
            className="focus-ring rounded-xl border border-[var(--border-color)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            Về bản đồ 8 chặng
          </button>
        </div>
      </section>
    );
  }

  if (activeStage) {
    return (
      <StageRunner
        stage={activeStage}
        soundEnabled={soundEnabled}
        onExit={() => setActiveStageId(null)}
        onFinish={(res) => {
          const newBadgeIds = onCompleteStage({
            stageId: activeStage.id,
            earnedXp: res.earnedXp,
            accuracy: res.accuracy,
            stars: res.stars,
            maxStreak: res.maxStreak,
            completedLabMissionIds: res.completedLabMissionIds,
          });
          playStageWin(soundEnabled);
          setSummary({
            stage: activeStage,
            ...res,
            newBadgeIds,
          });
          setActiveStageId(null);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero & live stats */}
      <section className="surface rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Học &amp; Chơi Mạch số qua 8 chặng
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Vừa bấm công tắc đèn LED <strong className="font-mono text-[var(--text-primary)]">0/1</strong> sống,
              vừa ghép cặp và điền nhanh bảng chuẩn để hiểu bản chất Chương 5–6 thật dễ nhớ — không
              nặng áp lực kiểm tra.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startStage(nextRecommended.id)}
                className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer transition-colors"
              >
                <Play className="h-4 w-4" />
                {completedCount === 0
                  ? 'Bắt đầu Chặng 1'
                  : completedCount >= LEARN_STAGES.length
                    ? 'Ôn lại Chặng 1'
                    : `Học tiếp Chặng ${nextRecommended.order}: ${nextRecommended.shortTitle}`}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSwitch(soundEnabled);
                  setHubSection('theory');
                }}
                className="focus-ring inline-flex items-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white cursor-pointer transition-colors"
              >
                <BookOpen className="h-4 w-4" />
                Đọc giảng từ gốc (mất gốc Ch.5–6)
              </button>
              <button
                type="button"
                onClick={() => setHubSection('sandbox')}
                className="focus-ring inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              >
                <Zap className="h-4 w-4 text-[var(--accent)]" />
                Mở phòng mạch tự do
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0 lg:w-72">
            <div className="surface-subtle rounded-xl px-3 py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Tổng XP</div>
              <div className="font-mono text-xl font-extrabold text-[var(--accent)] mt-0.5">
                {learn.xp}
              </div>
            </div>
            <div className="surface-subtle rounded-xl px-3 py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Chặng hoàn thành</div>
              <div className="font-mono text-xl font-extrabold text-[var(--ok)] mt-0.5">
                {completedCount}/{LEARN_STAGES.length}
              </div>
            </div>
            <div className="surface-subtle rounded-xl px-3 py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Combo cao nhất</div>
              <div className="font-mono text-xl font-extrabold text-[var(--warn)] mt-0.5">
                {learn.bestStreak}
              </div>
            </div>
            <div className="surface-subtle rounded-xl px-3 py-3">
              <div className="text-[11px] text-[var(--text-muted)]">Huy hiệu</div>
              <div className="font-mono text-xl font-extrabold text-[var(--text-primary)] mt-0.5">
                {learn.unlockedBadges.length}/{LEARN_BADGES.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section switch */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'path', label: 'Lộ trình 8 chặng', icon: Sparkles },
            { id: 'theory', label: 'Giảng từ gốc (8 bài)', icon: BookOpen },
            { id: 'sandbox', label: 'Phòng mạch tự do', icon: Cpu },
            { id: 'badges', label: `Huy hiệu (${learn.unlockedBadges.length}/${LEARN_BADGES.length})`, icon: Award },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = hubSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playSwitch(soundEnabled);
                setHubSection(tab.id);
              }}
              className={`focus-ring inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Learning Path */}
      {hubSection === 'path' && (
        <div className="space-y-6">
          {(['ch5', 'ch6'] as const).map((ch) => {
            const list = LEARN_STAGES.filter((s) => s.chapter === ch);
            return (
              <section key={ch} className="space-y-3">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {ch === 'ch5'
                    ? 'Phần 1 — Chương 5: Mạch tổ hợp (Chặng 1–4)'
                    : 'Phần 2 — Chương 6: Mạch tuần tự (Chặng 5–8)'}
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {list.map((stage) => {
                    const done = learn.completedStages[stage.id];
                    const isNext = nextRecommended.id === stage.id && !done;
                    return (
                      <div
                        key={stage.id}
                        className={`surface rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                          isNext ? 'ring-2 ring-[var(--accent)]/40 border-[var(--accent)]' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <span
                            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-base font-extrabold ${
                              done
                                ? 'bg-[var(--ok-soft)] text-[var(--ok)] border border-[var(--ok)]/40'
                                : isNext
                                  ? 'bg-[var(--accent)] text-white'
                                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-color)]'
                            }`}
                          >
                            {done ? <CheckCircle2 className="h-6 w-6" /> : stage.order}
                          </span>
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] leading-snug">
                                {stage.title}
                              </h3>
                              {done && (
                                <div className="flex items-center gap-0.5 shrink-0">
                                  {[1, 2, 3].map((n) => (
                                    <Star
                                      key={n}
                                      className={`h-4 w-4 ${
                                        n <= done.stars
                                          ? 'text-[var(--warn)] fill-[var(--warn)]'
                                          : 'text-[var(--border-color)]'
                                      }`}
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                              {stage.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-color)]">
                          <span className="text-xs text-[var(--text-muted)]">
                            {stage.steps.length} bước · ~{stage.estimatedMinutes} phút · +{stage.xpReward} XP
                          </span>
                          <button
                            type="button"
                            onClick={() => startStage(stage.id)}
                            className={`focus-ring rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                              done
                                ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]'
                                : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                            }`}
                          >
                            {done ? 'Chơi lại' : 'Vào chặng'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 1b. From-scratch Theory Lessons */}
      {hubSection === 'theory' && (() => {
        const curIdx = Math.max(0, THEORY_LESSONS.findIndex((l) => l.id === activeLessonId));
        const curLesson = THEORY_LESSONS[curIdx];
        const prevLesson = curIdx > 0 ? THEORY_LESSONS[curIdx - 1] : null;
        const nextLesson = curIdx < THEORY_LESSONS.length - 1 ? THEORY_LESSONS[curIdx + 1] : null;
        return (
          <section className="space-y-4">
            <div className="surface rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Chọn bài giảng từ gốc (mất gốc Chương 5 &amp; 6)
                </h2>
                <span className="text-xs text-[var(--text-muted)]">
                  Giải thích đời thường · không cần học vẹt
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {THEORY_LESSONS.map((l) => {
                  const active = l.id === curLesson.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        playSwitch(soundEnabled);
                        setActiveLessonId(l.id);
                      }}
                      className={`focus-ring text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span>{l.chapter === 'ch5' ? 'Ch.5' : 'Ch.6'} · Bài {l.order}</span>
                        <span className="opacity-75">{l.readMinutes}p</span>
                      </div>
                      <div className="text-xs sm:text-sm font-bold mt-1 leading-snug">
                        {l.shortTitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <article className="surface rounded-2xl p-5 sm:p-7 space-y-6">
              <TheoryLessonPanel
                lesson={curLesson}
                onStartStage={startStage}
                onPracticeTopic={onOpenPracticeTopic}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-color)]">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => {
                    if (!prevLesson) return;
                    playSwitch(soundEnabled);
                    setActiveLessonId(prevLesson.id);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {prevLesson ? `Bài ${prevLesson.order}: ${prevLesson.shortTitle}` : 'Bài đầu'}
                </button>
                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => {
                    if (!nextLesson) return;
                    playSwitch(soundEnabled);
                    setActiveLessonId(nextLesson.id);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white disabled:opacity-40 hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  {nextLesson ? `Bài ${nextLesson.order}: ${nextLesson.shortTitle}` : 'Hết 8 bài'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          </section>
        );
      })()}

      {/* 2. Free Circuit Sandbox */}
      {hubSection === 'sandbox' && (
        <section className="surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Phòng mạch tương tác tự do (8 mạch sống)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Chọn bất kỳ mạch nào bên dưới để tự tay gạt công tắc 0/1, bấm xung CLK và xem đèn LED
              đổi trạng thái trực tiếp.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(LAB_META) as InteractiveLabId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  playSwitch(soundEnabled);
                  setSandboxLab(id);
                }}
                className={`focus-ring rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  sandboxLab === id
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                {LAB_META[id].title}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {LAB_META[sandboxLab].title}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">{LAB_META[sandboxLab].subtitle}</p>
            <InteractiveLab labId={sandboxLab} soundEnabled={soundEnabled} />
          </div>
        </section>
      )}

      {/* 3. Badges */}
      {hubSection === 'badges' && (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEARN_BADGES.map((b) => {
            const unlocked = learn.unlockedBadges.includes(b.id);
            const Icon = BADGE_ICONS[b.icon];
            return (
              <div
                key={b.id}
                className={`surface rounded-2xl p-4 space-y-2.5 ${
                  unlocked ? 'border-[var(--warn)]/50 bg-[var(--warn-soft)]/30' : 'opacity-70'
                }`}
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                    unlocked
                      ? 'bg-[var(--warn-soft)] text-[var(--warn)] border border-[var(--warn)]/40'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-[var(--text-primary)]">{b.title}</h3>
                    {unlocked && (
                      <span className="text-[10px] font-bold text-[var(--ok)]">Đã mở</span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

/* ==================== STAGE RUNNER ==================== */
function StageRunner({
  stage,
  soundEnabled,
  onExit,
  onFinish,
}: {
  stage: LearnStage;
  soundEnabled: boolean;
  onExit: () => void;
  onFinish: (result: {
    earnedXp: number;
    accuracy: number;
    stars: 1 | 2 | 3;
    maxStreak: number;
    completedLabMissionIds: string[];
  }) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [scoredFirstTry, setScoredFirstTry] = useState<Record<string, boolean>>({});
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const [stepDone, setStepDone] = useState(false);
  const [showFullTheory, setShowFullTheory] = useState(false);

  const stageLesson = useMemo(
    () => THEORY_LESSONS.find((l) => l.stageId === stage.id) ?? null,
    [stage.id],
  );

  const step = stage.steps[stepIdx];
  const progressPct = Math.round(((stepIdx + (stepDone ? 1 : 0)) / stage.steps.length) * 100);
  const multiplier = calcComboMultiplier(combo);

  const recordOutcome = (stepId: string, correct: boolean, baseXp = 15) => {
    if (correct) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxStreak((m) => Math.max(m, nextCombo));
      const mult = calcComboMultiplier(nextCombo);
      setXpEarned((x) => x + baseXp * mult);
      setScoredFirstTry((prev) => (stepId in prev ? prev : { ...prev, [stepId]: true }));
      playCorrect(soundEnabled, nextCombo);
    } else {
      setCombo(0);
      setScoredFirstTry((prev) => (stepId in prev ? prev : { ...prev, [stepId]: false }));
      playWrong(soundEnabled);
    }
  };

  const handleNext = () => {
    playSwitch(soundEnabled);
    if (stepIdx < stage.steps.length - 1) {
      setStepIdx((i) => i + 1);
      setStepDone(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const gradedSteps = stage.steps.filter((s) => s.kind !== 'concept');
    const firstTryCorrect = gradedSteps.filter((s) => scoredFirstTry[s.id] === true).length;
    const accuracy =
      gradedSteps.length > 0 ? Math.round((firstTryCorrect / gradedSteps.length) * 100) : 100;
    const stars = calcStars(accuracy);
    onFinish({
      earnedXp: stage.xpReward + xpEarned,
      accuracy,
      stars,
      maxStreak,
      completedLabMissionIds: completedMissions,
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Runner header */}
      <div className="surface rounded-2xl px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="Quay lại bản đồ 8 chặng"
          className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--text-primary)] truncate">
              Chặng {stage.order}: {stage.shortTitle}
            </span>
            <span className="font-mono text-[var(--text-muted)] shrink-0">
              {stepIdx + 1}/{stage.steps.length}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${Math.max(progressPct, 8)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--warn-soft)] border border-[var(--warn)]/40 px-2 py-1 font-mono text-xs font-bold text-[var(--warn)]">
              <Flame className="h-3.5 w-3.5" /> ×{multiplier}
            </span>
          )}
          <span className="rounded-lg bg-[var(--accent-soft)] px-2 py-1 font-mono text-xs font-bold text-[var(--accent)]">
            +{xpEarned} XP
          </span>
        </div>
      </div>

      {/* Step Card */}
      <article key={step.id} className="surface rounded-2xl p-5 sm:p-6 space-y-5">
        <StepKindBadge step={step} />

        {step.kind === 'concept' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{step.title}</h2>
            <p className="text-sm sm:text-base font-medium text-[var(--text-primary)] leading-relaxed">
              {step.summary}
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              {step.keyPoints.map((kp, i) => (
                <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-[var(--accent)] shrink-0" />
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-3.5 text-sm text-[var(--text-primary)] flex items-start gap-2.5">
              <Lightbulb className="h-4 w-4 text-[var(--warn)] shrink-0 mt-0.5" />
              <span>{step.mnemonic}</span>
            </div>
            {stageLesson && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    playSwitch(soundEnabled);
                    setShowFullTheory((v) => !v);
                  }}
                  className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white cursor-pointer transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {showFullTheory
                    ? 'Thu gọn bài giảng chi tiết'
                    : 'Mất gốc phần này? Mở bài giảng chi tiết'}
                </button>
                {showFullTheory && (
                  <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
                    <TheoryLessonPanel lesson={stageLesson} compact />
                  </div>
                )}
              </div>
            )}
            {step.previewLab && (
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-bold text-[var(--text-muted)]">
                  Bấm thử ngay cho nhớ tay:
                </div>
                <InteractiveLab labId={step.previewLab} soundEnabled={soundEnabled} compact />
              </div>
            )}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Hiểu rồi, vào thử thách
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step.kind === 'lab_mission' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{step.title}</h2>
            <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
              {step.goal}
            </p>
            <InteractiveLab
              labId={step.labId}
              soundEnabled={soundEnabled}
              missionId={step.missionId}
              onMissionComplete={() => {
                if (stepDone) return;
                setStepDone(true);
                setCompletedMissions((prev) => Array.from(new Set([...prev, step.missionId])));
                recordOutcome(step.id, true, 25);
              }}
            />
            {!stepDone ? (
              <p className="rounded-lg bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                Gợi ý: {step.hint}
              </p>
            ) : (
              <div className="rounded-xl border border-[var(--ok)]/40 bg-[var(--ok-soft)] p-4 space-y-2">
                <div className="text-sm font-bold text-[var(--ok)]">Tuyệt vời! Bạn đã làm sáng đúng trạng thái mạch!</div>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">{step.explanation}</p>
              </div>
            )}
            {stepDone && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  Tiếp tục <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {step.kind === 'match' && (
          <MatchStepView
            step={step}
            soundEnabled={soundEnabled}
            onMistake={() => recordOutcome(step.id, false)}
            onComplete={() => {
              if (stepDone) return;
              setStepDone(true);
              recordOutcome(step.id, true, 20);
            }}
            done={stepDone}
            onNext={handleNext}
          />
        )}

        {step.kind === 'table_fill' && (
          <TableFillStepView
            step={step}
            soundEnabled={soundEnabled}
            onMistake={() => recordOutcome(step.id, false)}
            onComplete={() => {
              if (stepDone) return;
              setStepDone(true);
              recordOutcome(step.id, true, 20);
            }}
            done={stepDone}
            onNext={handleNext}
          />
        )}

        {step.kind === 'quick_check' && (
          <QuickCheckStepView
            step={step}
            onMistake={() => recordOutcome(step.id, false)}
            onComplete={() => {
              if (stepDone) return;
              setStepDone(true);
              recordOutcome(step.id, true, 15);
            }}
            done={stepDone}
            onNext={handleNext}
            isLast={stepIdx === stage.steps.length - 1}
          />
        )}
      </article>
    </div>
  );
}

function StepKindBadge({ step }: { step: LearnStep }) {
  const labels: Record<LearnStep['kind'], string> = {
    concept: 'Hiểu nhanh trong 15 giây',
    lab_mission: 'Nhiệm vụ đèn LED trực tiếp',
    match: 'Mini-game ghép cặp',
    table_fill: 'Điền nhanh bảng chuẩn',
    quick_check: 'Chốt nhanh kiến thức',
  };
  return (
    <span className="inline-flex items-center rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
      {labels[step.kind]}
    </span>
  );
}

/* ==================== MATCH MINI-GAME ==================== */
function MatchStepView({
  step,
  soundEnabled,
  onMistake,
  onComplete,
  done,
  onNext,
}: {
  step: LearnMatchStep;
  soundEnabled: boolean;
  onMistake: () => void;
  onComplete: () => void;
  done: boolean;
  onNext: () => void;
}) {
  const shuffledRight = useMemo(
    () => deterministicShuffle(step.pairs, step.id.length * 13 + 7),
    [step.pairs, step.id],
  );
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<string | null>(null);

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      playCorrect(soundEnabled, matchedIds.length + 1);
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      if (next.length === step.pairs.length) onComplete();
    } else {
      setWrongPair(rightId);
      onMistake();
      window.setTimeout(() => setWrongPair(null), 420);
      setSelectedLeft(null);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{step.title}</h2>
      <p className="text-sm text-[var(--text-secondary)]">{step.instruction}</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          {step.pairs.map((p) => {
            const matched = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  playSwitch(soundEnabled);
                  setSelectedLeft(p.id);
                }}
                className={`focus-ring w-full rounded-xl border p-3 text-left text-sm font-semibold transition-all cursor-pointer ${
                  matched
                    ? 'border-[var(--ok)]/40 bg-[var(--ok-soft)] text-[var(--ok)] opacity-85'
                    : active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] ring-2 ring-[var(--accent)]/30'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                {p.left}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {shuffledRight.map((p) => {
            const matched = matchedIds.includes(p.id);
            const isWrong = wrongPair === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched || !selectedLeft}
                onClick={() => handleRightClick(p.id)}
                className={`focus-ring w-full rounded-xl border p-3 text-left text-sm font-medium transition-all cursor-pointer ${
                  matched
                    ? 'border-[var(--ok)]/40 bg-[var(--ok-soft)] text-[var(--ok)] opacity-85'
                    : isWrong
                      ? 'border-[var(--err)] bg-[var(--err-soft)] text-[var(--err)] animate-shake-gentle'
                      : selectedLeft
                        ? 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {p.right}
              </button>
            );
          })}
        </div>
      </div>

      {done && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--ok)]/40 bg-[var(--ok-soft)] p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--ok)]">Ghép chuẩn cả {step.pairs.length} cặp!</div>
            <p className="text-sm text-[var(--text-primary)]">{step.explanation}</p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Tiếp tục <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== TABLE FILL ==================== */
function TableFillStepView({
  step,
  soundEnabled,
  onMistake,
  onComplete,
  done,
  onNext,
}: {
  step: LearnTableFillStep;
  soundEnabled: boolean;
  onMistake: () => void;
  onComplete: () => void;
  done: boolean;
  onNext: () => void;
}) {
  const blanks = useMemo(() => {
    const list: { key: string; answer: string }[] = [];
    step.rows.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell.blank && cell.answer !== undefined) list.push({ key: `${r}-${c}`, answer: cell.answer });
      }),
    );
    return list;
  }, [step.rows]);

  const [values, setValues] = useState<Record<string, string>>({});
  const [selectedKey, setSelectedKey] = useState<string | null>(blanks[0]?.key ?? null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePickChoice = (choice: string) => {
    if (!selectedKey || done) return;
    playSwitch(soundEnabled);
    setValues((prev) => ({ ...prev, [selectedKey]: choice }));
    setErrorMsg(null);
    const nextBlank = blanks.find((b) => b.key !== selectedKey && !values[b.key]);
    if (nextBlank) setSelectedKey(nextBlank.key);
  };

  const handleCheck = () => {
    const allFilled = blanks.every((b) => Boolean(values[b.key]));
    if (!allFilled) {
      setErrorMsg('Điền nốt các ô trống trước khi kiểm tra nhé.');
      return;
    }
    const wrong = blanks.filter((b) => values[b.key] !== b.answer);
    if (wrong.length === 0) {
      onComplete();
      setErrorMsg(null);
    } else {
      setErrorMsg(`Còn ${wrong.length} ô chưa đúng — đã tô đỏ để bạn sửa lại ngay!`);
      setSelectedKey(wrong[0].key);
      onMistake();
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{step.title}</h2>
      <p className="text-sm text-[var(--text-secondary)]">{step.instruction}</p>

      <div className="overflow-x-auto table-scroll">
        <table className="w-full min-w-[340px] border-collapse text-sm font-mono">
          <thead>
            <tr className="bg-[var(--bg-subtle)]">
              {step.headers.map((h) => (
                <th
                  key={h}
                  className="border border-[var(--border-color)] px-3 py-2 text-center font-bold text-[var(--text-primary)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => {
                  if (!cell.blank) {
                    return (
                      <td
                        key={c}
                        className="border border-[var(--border-color)] px-3 py-2 text-center text-[var(--text-secondary)]"
                      >
                        {cell.value}
                      </td>
                    );
                  }
                  const key = `${r}-${c}`;
                  const val = values[key] ?? '';
                  const isSel = selectedKey === key && !done;
                  const isBad = Boolean(errorMsg && val && val !== cell.answer);
                  return (
                    <td key={c} className="border border-[var(--border-color)] p-1.5 text-center">
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => {
                          playSwitch(soundEnabled);
                          setSelectedKey(key);
                        }}
                        className={`focus-ring w-full min-w-[44px] rounded-lg border py-1.5 font-bold cursor-pointer transition-colors ${
                          done
                            ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                            : isBad
                              ? 'border-[var(--err)] bg-[var(--err-soft)] text-[var(--err)]'
                              : isSel
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {val || '?'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!done && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Chọn giá trị:</span>
            {step.choices.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => handlePickChoice(ch)}
                className="focus-ring rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 font-mono text-sm font-extrabold text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
              >
                {ch}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleCheck}
            className="focus-ring rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            Kiểm tra bảng
          </button>
        </div>
      )}

      {errorMsg && (
        <p className="rounded-lg bg-[var(--err-soft)] px-3 py-2 text-xs font-semibold text-[var(--err)]">
          {errorMsg}
        </p>
      )}

      {done && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--ok)]/40 bg-[var(--ok-soft)] p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--ok)]">Điền bảng chính xác 100%!</div>
            <p className="text-sm text-[var(--text-primary)]">{step.explanation}</p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Tiếp tục <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== QUICK CHECK ==================== */
function QuickCheckStepView({
  step,
  onMistake,
  onComplete,
  done,
  onNext,
  isLast,
}: {
  step: Extract<LearnStep, { kind: 'quick_check' }>;
  onMistake: () => void;
  onComplete: () => void;
  done: boolean;
  onNext: () => void;
  isLast: boolean;
}) {
  const [wrongPicked, setWrongPicked] = useState<number[]>([]);

  const handlePick = (idx: number) => {
    if (done || wrongPicked.includes(idx)) return;
    if (idx === step.correctIndex) {
      onComplete();
    } else {
      setWrongPicked((prev) => [...prev, idx]);
      onMistake();
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{step.title}</h2>
      <p className="text-base font-medium leading-relaxed text-[var(--text-primary)]">
        {step.prompt}
      </p>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {step.options.map((opt, i) => {
          const isCorrect = done && i === step.correctIndex;
          const isWrong = wrongPicked.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={done || isWrong}
              onClick={() => handlePick(i)}
              className={`focus-ring flex items-start gap-2.5 rounded-xl border p-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                isCorrect
                  ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--text-primary)]'
                  : isWrong
                    ? 'border-[var(--err)] bg-[var(--err-soft)] text-[var(--err)] opacity-80'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <span className="font-mono text-xs font-bold mt-0.5">{String.fromCharCode(65 + i)}.</span>
              <span className="flex-1 leading-relaxed">{opt}</span>
              {isCorrect && <CheckCircle2 className="h-4 w-4 text-[var(--ok)] shrink-0 mt-0.5" />}
              {isWrong && <XCircle className="h-4 w-4 text-[var(--err)] shrink-0 mt-0.5" />}
            </button>
          );
        })}
      </div>

      {wrongPicked.length > 0 && !done && (
        <p className="text-xs font-semibold text-[var(--err)]">
          Chưa đúng rồi — thử chọn phương án khác nhé (không bị trừ mạng đâu)!
        </p>
      )}

      {done && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--ok)]/40 bg-[var(--ok-soft)] p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--ok)]">Chuẩn xác!</div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">{step.explanation}</p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              {isLast ? 'Hoàn thành chặng!' : 'Tiếp tục'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
