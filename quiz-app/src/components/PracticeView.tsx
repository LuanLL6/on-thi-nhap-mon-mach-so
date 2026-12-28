import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Search,
  Shuffle,
  X,
  XCircle,
} from 'lucide-react';
import {
  ALL_QUESTIONS,
  ALL_TOPICS,
  CHAPTER_LABELS,
  DIFFICULTY_LABELS,
  SOURCE_LABELS,
} from '../data/questions';
import { findLessonByTopic } from '../data/theoryLessons';
import type { ProgressState } from '../data/types';
import {
  filterQuestions,
  keepOriginalOptions,
  shuffleArray,
  shuffleOptionsPreservingAnswer,
  type QuizFilter,
} from '../utils/quizLogic';
import { CircuitDiagram } from './CircuitDiagrams';
import { TheoryLessonPanel } from './TheoryLessonPanel';

interface PracticeViewProps {
  filter: QuizFilter;
  onChangeFilter: (next: QuizFilter) => void;
  progress: ProgressState;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onToggleFlag: (questionId: string) => void;
  /** Optional explicit question subset (e.g. "Ôn lại các câu sai từ đề thi") */
  pinnedIds: string[] | null;
  onClearPinned: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PracticeView: React.FC<PracticeViewProps> = ({
  filter,
  onChangeFilter,
  progress,
  onRecordAnswer,
  onToggleFlag,
  pinnedIds,
  onClearPinned,
}) => {
  const [shuffleOrder, setShuffleOrder] = useState(false);
  const [shuffleOpts, setShuffleOpts] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [sessionSelected, setSessionSelected] = useState<Record<string, number>>({});
  const [theoryOpen, setTheoryOpen] = useState(false);

  const flaggedSet = useMemo(() => new Set(progress.flaggedIds), [progress.flaggedIds]);

  const baseList = useMemo(() => {
    if (pinnedIds) {
      const idSet = new Set(pinnedIds);
      return ALL_QUESTIONS.filter((q) => idSet.has(q.id));
    }
    return filterQuestions(ALL_QUESTIONS, filter, progress.answers, flaggedSet);
  }, [pinnedIds, filter, progress.answers, flaggedSet]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const orderedItems = useMemo(() => {
    const list = shuffleOrder ? shuffleArray(baseList) : baseList;
    return list.map((q) => (shuffleOpts ? shuffleOptionsPreservingAnswer(q) : keepOriginalOptions(q)));
  }, [baseList.map((q) => q.id).join(','), shuffleOrder, shuffleOpts, shuffleSeed]);

  useEffect(() => {
    setCurrentIdx(0);
  }, [filter.chapter, filter.topic, filter.sourceType, filter.difficulty, filter.status, pinnedIds]);

  const safeIdx = Math.min(currentIdx, Math.max(0, orderedItems.length - 1));
  const current = orderedItems[safeIdx];
  const selectedOpt = current ? sessionSelected[current.question.id] : undefined;
  const isAnswered = typeof selectedOpt === 'number';
  const isFlagged = current ? flaggedSet.has(current.question.id) : false;

  const handleSelectOption = (displayIdx: number) => {
    if (!current || isAnswered) return;
    setSessionSelected((prev) => ({ ...prev, [current.question.id]: displayIdx }));
    const isCorrect = displayIdx === current.correctIndex;
    onRecordAnswer(
      current.question.id,
      current.originalIndices[displayIdx],
      isCorrect,
    );
  };

  const handleRetryCurrent = () => {
    if (!current) return;
    setSessionSelected((prev) => {
      const copy = { ...prev };
      delete copy[current.question.id];
      return copy;
    });
  };

  // Keyboard shortcuts: 1-4 / A-D, ArrowLeft/Right, F flag, Escape close modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && theoryOpen) {
        setTheoryOpen(false);
        return;
      }
      if (theoryOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (!current) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowright' && safeIdx < orderedItems.length - 1) setCurrentIdx(safeIdx + 1);
      else if (k === 'arrowleft' && safeIdx > 0) setCurrentIdx(safeIdx - 1);
      else if (k === 'f') onToggleFlag(current.question.id);
      else if (['1', '2', '3', '4'].includes(k)) handleSelectOption(Number(k) - 1);
      else if (['a', 'b', 'c', 'd'].includes(k)) handleSelectOption(k.charCodeAt(0) - 97);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeTheoryLesson = current ? findLessonByTopic(current.question.topic) : null;

  return (
    <div className="space-y-5">
      {/* Filters */}
      <section className="surface rounded-xl p-4 space-y-3">
        {pinnedIds && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-sm text-[var(--accent)]">
            <span className="font-semibold">
              Đang ôn tập danh sách chọn lọc ({pinnedIds.length} câu từ lượt thi thử trước).
            </span>
            <button
              type="button"
              onClick={onClearPinned}
              className="focus-ring underline font-semibold text-xs"
            >
              Quay về toàn bộ ngân hàng
            </button>
          </div>
        )}

        {!pinnedIds && (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Lọc theo chương"
              value={filter.chapter}
              onChange={(e) =>
                onChangeFilter({
                  ...filter,
                  chapter: e.target.value as QuizFilter['chapter'],
                  topic: 'all',
                })
              }
              className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {Object.entries(CHAPTER_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo chuyên đề"
              value={filter.topic}
              onChange={(e) => onChangeFilter({ ...filter, topic: e.target.value })}
              className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="all">Tất cả chủ đề con</option>
              {ALL_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo nguồn"
              value={filter.sourceType}
              onChange={(e) =>
                onChangeFilter({ ...filter, sourceType: e.target.value as QuizFilter['sourceType'] })
              }
              className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {Object.entries(SOURCE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo mức độ"
              value={filter.difficulty}
              onChange={(e) =>
                onChangeFilter({ ...filter, difficulty: e.target.value as QuizFilter['difficulty'] })
              }
              className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {Object.entries(DIFFICULTY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo trạng thái"
              value={filter.status}
              onChange={(e) =>
                onChangeFilter({ ...filter, status: e.target.value as QuizFilter['status'] })
              }
              className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="unanswered">Chưa làm</option>
              <option value="wrong">Đang làm sai</option>
              <option value="flagged">Đã gắn cờ</option>
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={filter.search}
              onChange={(e) => onChangeFilter({ ...filter, search: e.target.value })}
              placeholder="Tìm từ khóa: 74LS138, CLA, MOD-6, Shannon, parity..."
              className="focus-ring w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] pl-9 pr-3 py-1.5 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={shuffleOrder}
                onChange={(e) => setShuffleOrder(e.target.checked)}
                className="rounded"
              />
              Xáo trộn câu
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={shuffleOpts}
                onChange={(e) => setShuffleOpts(e.target.checked)}
                className="rounded"
              />
              Xáo trộn đáp án
            </label>
            {(shuffleOrder || shuffleOpts) && (
              <button
                type="button"
                onClick={() => {
                  setShuffleSeed((s) => s + 1);
                  setSessionSelected({});
                }}
                className="focus-ring inline-flex items-center gap-1 rounded-md border border-[var(--border-color)] px-2 py-1 text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <Shuffle className="h-3.5 w-3.5" /> Trộn lại
              </button>
            )}
            <span className="font-mono font-semibold text-[var(--text-primary)] pl-1">
              {orderedItems.length} câu
            </span>
          </div>
        </div>
      </section>

      {/* Empty state */}
      {!current ? (
        <div className="surface rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[var(--text-primary)]">
            Không có câu hỏi nào khớp bộ lọc hiện tại.
          </p>
          <p className="text-sm text-[var(--text-muted)]">
            Thử đổi lại chương, nguồn hoặc xóa từ khóa tìm kiếm để xem đủ câu hỏi.
          </p>
          <button
            type="button"
            onClick={() => {
              onClearPinned();
              onChangeFilter({
                chapter: 'all',
                topic: 'all',
                sourceType: 'all',
                difficulty: 'all',
                status: 'all',
                search: '',
              });
            }}
            className="focus-ring rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          >
            Xem toàn bộ {ALL_QUESTIONS.length} câu
          </button>
        </div>
      ) : (
        <article className="surface rounded-xl p-5 sm:p-6 space-y-5">
          {/* Header metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-color)]">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[var(--accent-soft)] px-2 py-1 font-mono font-semibold text-[var(--accent)]">
                Câu {safeIdx + 1} / {orderedItems.length}
              </span>
              <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 font-medium text-[var(--text-secondary)]">
                {current.question.topic}
              </span>
              <span className="rounded-md border border-[var(--border-color)] px-2 py-1 text-[var(--text-muted)]">
                {current.question.difficulty === 'easy'
                  ? 'Cơ bản'
                  : current.question.difficulty === 'medium'
                    ? 'Trung bình'
                    : 'Vận dụng'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheoryOpen(true)}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Xem lý thuyết</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFlag(current.question.id)}
                className={`focus-ring inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  isFlagged
                    ? 'border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]'
                    : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFlagged ? 'currentColor' : 'none'} />
                {isFlagged ? 'Đã gắn cờ' : 'Gắn cờ (F)'}
              </button>
            </div>
          </div>

          {/* Prompt */}
          <h2 className="text-base sm:text-lg font-semibold leading-relaxed text-[var(--text-primary)]">
            {current.question.prompt}
          </h2>

          {/* Optional Truth Table */}
          {current.question.table && (
            <div className="overflow-x-auto table-scroll">
              <table className="min-w-[320px] border-collapse text-sm font-mono">
                <thead>
                  <tr className="bg-[var(--bg-subtle)]">
                    {current.question.table.headers.map((h) => (
                      <th
                        key={h}
                        className="border border-[var(--border-color)] px-3 py-1.5 text-center font-semibold text-[var(--text-primary)]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {current.question.table.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className="border border-[var(--border-color)] px-3 py-1.5 text-center text-[var(--text-secondary)]"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Optional Circuit SVG Diagram */}
          {current.question.diagramId && (
            <div className="surface-subtle rounded-xl p-3 sm:p-4 overflow-x-auto">
              <CircuitDiagram id={current.question.diagramId} />
            </div>
          )}

          {/* Options */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {current.options.map((optText, i) => {
              const chosen = selectedOpt === i;
              const correct = i === current.correctIndex;
              let cls =
                'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--bg-subtle)]';
              if (isAnswered) {
                if (correct) cls = 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--text-primary)]';
                else if (chosen) cls = 'border-[var(--err)] bg-[var(--err-soft)] text-[var(--text-primary)]';
                else cls = 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-75';
              }
              return (
                <button
                  key={i}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(i)}
                  className={`focus-ring flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${cls}`}
                >
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                      isAnswered && correct
                        ? 'bg-[var(--ok)] text-white'
                        : isAnswered && chosen
                          ? 'bg-[var(--err)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {OPTION_LETTERS[i]}
                  </span>
                  <span className="text-sm leading-relaxed font-medium flex-1">{optText}</span>
                  {isAnswered && correct && <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ok)] mt-0.5" />}
                  {isAnswered && chosen && !correct && <XCircle className="h-4 w-4 shrink-0 text-[var(--err)] mt-0.5" />}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback & Explanation */}
          {isAnswered && (
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-sm font-bold ${
                    selectedOpt === current.correctIndex ? 'text-[var(--ok)]' : 'text-[var(--err)]'
                  }`}
                >
                  {selectedOpt === current.correctIndex
                    ? 'Chính xác!'
                    : `Chưa đúng — đáp án đúng là ${OPTION_LETTERS[current.correctIndex]}.`}
                </span>
                <button
                  type="button"
                  onClick={handleRetryCurrent}
                  className="focus-ring inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Chọn lại câu này
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                {current.question.explanation}
              </p>
              {current.question.keyTakeaway && (
                <p className="rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--accent)]">
                  Mẹo ghi nhớ: {current.question.keyTakeaway}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)]">
                <span>Nguồn: {current.question.sourceLabel}</span>
                {current.question.sourceUrl && (
                  <a
                    href={current.question.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                  >
                    Mở đúng đoạn giảng YouTube <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Bottom nav */}
          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 hover:bg-[var(--bg-subtle)]"
            >
              <ArrowLeft className="h-4 w-4" /> Câu trước
            </button>
            <span className="hidden sm:inline text-xs text-[var(--text-muted)]">
              Phím tắt: A–D / 1–4 chọn · ←/→ chuyển · F gắn cờ
            </span>
            <button
              type="button"
              disabled={safeIdx >= orderedItems.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(orderedItems.length - 1, i + 1))}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-white disabled:opacity-40 hover:bg-[var(--accent-hover)]"
            >
              Câu tiếp <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </article>
      )}

      {/* In-place From-Scratch Theory Modal */}
      {theoryOpen && activeTheoryLesson && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Lý thuyết: ${activeTheoryLesson.title}`}
          onClick={() => setTheoryOpen(false)}
        >
          <div
            className="surface relative w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-4 sm:px-6 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-color)] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                <BookOpen className="h-4 w-4" />
                Giảng từ gốc cho câu hỏi này
              </span>
              <button
                type="button"
                onClick={() => setTheoryOpen(false)}
                aria-label="Đóng lý thuyết"
                className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
              <TheoryLessonPanel lesson={activeTheoryLesson} compact />

              <div className="pt-2 border-t border-[var(--border-color)] flex justify-end">
                <button
                  type="button"
                  onClick={() => setTheoryOpen(false)}
                  className="focus-ring rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  Đóng &amp; làm tiếp câu này
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
