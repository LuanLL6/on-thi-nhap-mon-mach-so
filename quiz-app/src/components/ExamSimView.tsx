import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { ALL_QUESTIONS, EXAM_SETS } from '../data/questions';
import type { ExamAttemptRecord } from '../data/types';
import {
  formatDuration,
  keepOriginalOptions,
  scoreExamAttempt,
  shuffleArray,
  shuffleOptionsPreservingAnswer,
  type ShuffledQuestion,
} from '../utils/quizLogic';
import { CircuitDiagram } from './CircuitDiagrams';

interface ExamSimViewProps {
  initialExamSetId: string | null;
  onClearInitialExam: () => void;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onAddExamAttempt: (attempt: ExamAttemptRecord) => void;
  onReviewWrongIds: (ids: string[]) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

type ExamPhase = 'setup' | 'running' | 'result';

export const ExamSimView: React.FC<ExamSimViewProps> = ({
  initialExamSetId,
  onClearInitialExam,
  onRecordAnswer,
  onAddExamAttempt,
  onReviewWrongIds,
}) => {
  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [customCount, setCustomCount] = useState<14 | 20 | 30>(14);
  const [customScope, setCustomScope] = useState<'all' | 'ch5' | 'ch6' | 'final_exam_yt'>('all');
  const [customMinutes, setCustomMinutes] = useState(25);

  const [examTitle, setExamTitle] = useState('');
  const [examMode, setExamMode] = useState<'official' | 'custom'>('official');
  const [items, setItems] = useState<ShuffledQuestion[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [idx, setIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [totalSec, setTotalSec] = useState(0);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');

  const startOfficial = (examSetId: string) => {
    const ex = EXAM_SETS.find((e) => e.id === examSetId);
    if (!ex) return;
    const qs = ALL_QUESTIONS.filter((q) => q.examSetId === ex.id);
    setExamTitle(ex.title);
    setExamMode('official');
    setItems(qs.map((q) => keepOriginalOptions(q)));
    setSelected({});
    setFlagged(new Set());
    setIdx(0);
    setTotalSec(ex.durationMinutes * 60);
    setRemainingSec(ex.durationMinutes * 60);
    setShowConfirmSubmit(false);
    setReviewFilter('all');
    setPhase('running');
  };

  const startCustom = () => {
    let pool = ALL_QUESTIONS;
    if (customScope === 'ch5') pool = ALL_QUESTIONS.filter((q) => q.chapter === 'ch5');
    else if (customScope === 'ch6') pool = ALL_QUESTIONS.filter((q) => q.chapter === 'ch6');
    else if (customScope === 'final_exam_yt') {
      pool = ALL_QUESTIONS.filter((q) => q.sourceType === 'final_exam_yt');
    }
    const picked = shuffleArray(pool).slice(0, Math.min(customCount, pool.length));
    setExamTitle(
      `Đề trộn ${picked.length} câu (${
        customScope === 'all'
          ? 'Tất cả'
          : customScope === 'ch5'
            ? 'Chương 5'
            : customScope === 'ch6'
              ? 'Chương 6'
              : 'Đề cuối kỳ'
      })`,
    );
    setExamMode('custom');
    setItems(picked.map((q) => shuffleOptionsPreservingAnswer(q)));
    setSelected({});
    setFlagged(new Set());
    setIdx(0);
    setTotalSec(customMinutes * 60);
    setRemainingSec(customMinutes * 60);
    setShowConfirmSubmit(false);
    setReviewFilter('all');
    setPhase('running');
  };

  useEffect(() => {
    if (initialExamSetId) {
      startOfficial(initialExamSetId);
      onClearInitialExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialExamSetId]);

  const finishExam = () => {
    const scored = scoreExamAttempt(items, selected);
    for (const item of items) {
      const sel = selected[item.question.id];
      if (typeof sel === 'number') {
        onRecordAnswer(
          item.question.id,
          item.originalIndices[sel],
          sel === item.correctIndex,
        );
      }
    }
    onAddExamAttempt({
      id: `exam-${Date.now()}`,
      mode: examMode,
      title: examTitle,
      score10: scored.score10,
      correctCount: scored.correctCount,
      totalCount: scored.totalCount,
      durationSec: Math.max(1, totalSec - remainingSec),
      completedAt: Date.now(),
      wrongIds: scored.wrongIds,
    });
    setShowConfirmSubmit(false);
    setPhase('result');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    if (remainingSec <= 0) {
      finishExam();
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remainingSec]);

  const result = useMemo(
    () => (phase === 'result' ? scoreExamAttempt(items, selected) : null),
    [phase, items, selected],
  );

  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <section className="space-y-3">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
            Thi thử theo đề cuối kỳ thật
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Chọn đúng một đề thi cuối kỳ đã được đối chiếu từ video YouTube (giữ nguyên thứ tự câu &amp; phương án gốc).
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {EXAM_SETS.map((ex) => {
              const count = ALL_QUESTIONS.filter((q) => q.examSetId === ex.id).length;
              return (
                <div key={ex.id} className="surface rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-bold text-[var(--accent)]">{ex.shortTitle}</span>
                      <span className="text-[var(--text-muted)]">{count} câu · {ex.durationMinutes} phút</span>
                    </div>
                    <h2 className="font-bold text-base text-[var(--text-primary)]">{ex.title}</h2>
                    {ex.note && <p className="text-xs text-[var(--text-muted)] leading-relaxed">{ex.note}</p>}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)]">
                    <a
                      href={ex.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                    >
                      Video giải đề <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => startOfficial(ex.id)}
                      className="focus-ring rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                    >
                      Bắt đầu thi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface rounded-xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Hoặc tạo đề trộn ngẫu nhiên tính giờ
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Tự động xáo trộn cả câu hỏi lẫn thứ tự phương án A/B/C/D để rèn phản xạ chống học vẹt.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              Phạm vi câu hỏi
              <select
                value={customScope}
                onChange={(e) => setCustomScope(e.target.value as typeof customScope)}
                className="focus-ring w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="all">Toàn bộ (Ch5 + Ch6 + Đề cuối kỳ)</option>
                <option value="final_exam_yt">Chỉ câu từ đề cuối kỳ</option>
                <option value="ch5">Chỉ Chương 5 — Mạch tổ hợp</option>
                <option value="ch6">Chỉ Chương 6 — Mạch tuần tự</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              Số lượng câu
              <select
                value={customCount}
                onChange={(e) => setCustomCount(Number(e.target.value) as 14 | 20 | 30)}
                className="focus-ring w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value={14}>14 câu (chuẩn đề cuối kỳ)</option>
                <option value={20}>20 câu</option>
                <option value={30}>30 câu</option>
              </select>
            </label>
            <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
              Thời gian làm bài
              <select
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Number(e.target.value))}
                className="focus-ring w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value={15}>15 phút</option>
                <option value={25}>25 phút</option>
                <option value={35}>35 phút</option>
                <option value={45}>45 phút</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={startCustom}
            className="focus-ring rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Tạo đề và bắt đầu tính giờ
          </button>
        </section>
      </div>
    );
  }

  if (phase === 'running') {
    const current = items[idx];
    const answeredCount = Object.keys(selected).length;
    const blankCount = items.length - answeredCount;
    const lowTime = remainingSec < 120;

    return (
      <div className="space-y-4">
        {/* Top bar */}
        <div className="surface rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[var(--text-muted)]">Đang thi thử</div>
            <div className="font-bold text-sm sm:text-base text-[var(--text-primary)]">{examTitle}</div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold ${
                lowTime
                  ? 'bg-[var(--err-soft)] text-[var(--err)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatDuration(remainingSec)}
            </span>
            <button
              type="button"
              onClick={() => (blankCount > 0 ? setShowConfirmSubmit(true) : finishExam())}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <Send className="h-3.5 w-3.5" /> Nộp bài
            </button>
          </div>
        </div>

        {/* Confirm submit modal inline */}
        {showConfirmSubmit && (
          <div className="rounded-xl border border-[var(--warn)] bg-[var(--warn-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-[var(--warn)]">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>
                Bạn còn <strong>{blankCount} câu chưa trả lời</strong>. Nộp bài ngay bây giờ hay tiếp tục làm?
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={finishExam}
                className="focus-ring rounded-lg bg-[var(--warn)] px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Vẫn nộp bài
              </button>
              <button
                type="button"
                onClick={() => setShowConfirmSubmit(false)}
                className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
              >
                Quay lại làm tiếp
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
          <article className="surface rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-color)]">
              <span className="font-mono text-xs font-bold text-[var(--accent)]">
                Câu {idx + 1} / {items.length} · {current.question.topic}
              </span>
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => {
                    const next = new Set(prev);
                    if (next.has(current.question.id)) next.delete(current.question.id);
                    else next.add(current.question.id);
                    return next;
                  })
                }
                className={`focus-ring inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-semibold ${
                  flagged.has(current.question.id)
                    ? 'border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]'
                    : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  fill={flagged.has(current.question.id) ? 'currentColor' : 'none'}
                />
                Xem lại
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] leading-relaxed">
              {current.question.prompt}
            </h2>

            {current.question.table && (
              <div className="overflow-x-auto table-scroll">
                <table className="min-w-[300px] border-collapse text-sm font-mono">
                  <thead>
                    <tr className="bg-[var(--bg-subtle)]">
                      {current.question.table.headers.map((h) => (
                        <th key={h} className="border border-[var(--border-color)] px-3 py-1.5 text-center">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {current.question.table.rows.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((c, ci) => (
                          <td key={ci} className="border border-[var(--border-color)] px-3 py-1.5 text-center">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {current.question.diagramId && (
              <div className="surface-subtle rounded-xl p-3 overflow-x-auto">
                <CircuitDiagram id={current.question.diagramId} />
              </div>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              {current.options.map((opt, oi) => {
                const chosen = selected[current.question.id] === oi;
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() =>
                      setSelected((prev) => ({ ...prev, [current.question.id]: oi }))
                    }
                    className={`focus-ring flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      chosen
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                        chosen
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {OPTION_LETTERS[oi]}
                    </span>
                    <span className="text-sm font-medium leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-medium disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" /> Câu trước
              </button>
              <button
                type="button"
                disabled={idx >= items.length - 1}
                onClick={() => setIdx((i) => Math.min(items.length - 1, i + 1))}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                Câu tiếp <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>

          <aside className="surface rounded-xl p-4 h-fit space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--text-primary)]">Danh sách câu</span>
              <span className="font-mono text-[var(--text-muted)]">
                {answeredCount}/{items.length}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {items.map((it, i) => {
                const done = typeof selected[it.question.id] === 'number';
                const isFlag = flagged.has(it.question.id);
                return (
                  <button
                    key={it.question.id}
                    type="button"
                    onClick={() => setIdx(i)}
                    className={`focus-ring relative h-9 rounded-lg font-mono text-xs font-bold border transition-colors ${
                      i === idx
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30 bg-[var(--accent)] text-white'
                        : done
                          ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {i + 1}
                    {isFlag && (
                      <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[var(--warn)]" />
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="focus-ring w-full rounded-lg border border-[var(--border-color)] py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            >
              Thoát về chọn đề
            </button>
          </aside>
        </div>
      </div>
    );
  }

  // Result view
  if (!result) return null;
  const shownItems =
    reviewFilter === 'wrong'
      ? items.filter((it) => selected[it.question.id] !== it.correctIndex)
      : items;

  return (
    <div className="space-y-5">
      <section className="surface rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-[var(--accent)] font-semibold">Kết quả bài thi</div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">{examTitle}</h1>
          </div>
          <div className="text-right">
            <div className="text-3xl sm:text-4xl font-extrabold font-mono text-[var(--accent)]">
              {result.score10.toFixed(2)}<span className="text-lg text-[var(--text-muted)]">/10</span>
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Đúng {result.correctCount}/{result.totalCount} · Sai {result.wrongCount} · Bỏ trống {result.blankCount}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {result.wrongIds.length > 0 && (
            <button
              type="button"
              onClick={() => onReviewWrongIds(result.wrongIds)}
              className="focus-ring inline-flex items-center gap-2 rounded-lg bg-[var(--err)] px-4 py-2 text-sm font-semibold text-white"
            >
              Ôn lại {result.wrongIds.length} câu sai/bỏ trống
            </button>
          )}
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-4 w-4" /> Chọn đề khác
          </button>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[var(--border-color)]">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Thống kê theo chuyên đề</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {result.topicStats.map((st) => (
              <div key={st.topic} className="surface-subtle rounded-lg p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{st.topic}</span>
                  <span className="font-mono font-bold text-[var(--text-secondary)]">
                    {st.correct}/{st.total} ({st.accuracy}%)
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--border-color)] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      st.accuracy >= 75 ? 'bg-[var(--ok)]' : st.accuracy >= 50 ? 'bg-[var(--warn)]' : 'bg-[var(--err)]'
                    }`}
                    style={{ width: `${Math.max(st.accuracy, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Xem lại đáp án &amp; lời giải</h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`focus-ring rounded-lg px-3 py-1 text-xs font-semibold ${
                reviewFilter === 'all'
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-color)] text-[var(--text-secondary)]'
              }`}
            >
              Tất cả ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('wrong')}
              className={`focus-ring rounded-lg px-3 py-1 text-xs font-semibold ${
                reviewFilter === 'wrong'
                  ? 'bg-[var(--err)] text-white'
                  : 'border border-[var(--border-color)] text-[var(--text-secondary)]'
              }`}
            >
              Sai / trống ({result.wrongIds.length})
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {shownItems.map((it) => {
            const origIdx = items.indexOf(it);
            const sel = selected[it.question.id];
            const ok = sel === it.correctIndex;
            return (
              <div key={it.question.id} className="surface rounded-xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    <span className="font-mono text-[var(--accent)] mr-2">Câu {origIdx + 1}.</span>
                    {it.question.prompt}
                  </div>
                  {ok ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ok)]" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-[var(--err)]" />
                  )}
                </div>
                <div className="text-xs text-[var(--text-secondary)] flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    Bạn chọn:{' '}
                    <strong className={ok ? 'text-[var(--ok)]' : 'text-[var(--err)]'}>
                      {typeof sel === 'number'
                        ? `${OPTION_LETTERS[sel]}. ${it.options[sel]}`
                        : 'Bỏ trống'}
                    </strong>
                  </span>
                  {!ok && (
                    <span>
                      Đáp án đúng:{' '}
                      <strong className="text-[var(--ok)]">
                        {OPTION_LETTERS[it.correctIndex]}. {it.options[it.correctIndex]}
                      </strong>
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] bg-[var(--bg-subtle)] rounded-lg p-3">
                  {it.question.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
