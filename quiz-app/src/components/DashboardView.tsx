import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Download,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ALL_QUESTIONS, EXAM_SETS } from '../data/questions';
import type { ProgressState } from '../data/types';
import { computeOverallTopicStats } from '../utils/quizLogic';

interface DashboardViewProps {
  progress: ProgressState;
  onQuickPractice: (opts: {
    chapter?: 'all' | 'ch5' | 'ch6';
    sourceType?: 'all' | 'final_exam_yt' | 'slide_ch5' | 'slide_ch6' | 'video_ch5_ch6';
    status?: 'all' | 'unanswered' | 'wrong' | 'flagged';
  }) => void;
  onStartOfficialExam: (examSetId: string) => void;
  onOpenLearn: () => void;
  onExport: () => void;
  onImport: (text: string) => { ok: boolean; message: string };
  onReset: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  onQuickPractice,
  onStartOfficialExam,
  onOpenLearn,
  onExport,
  onImport,
  onReset,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const totalQuestions = ALL_QUESTIONS.length;
  const answeredIds = Object.keys(progress.answers).filter((id) =>
    ALL_QUESTIONS.some((q) => q.id === id),
  );
  const answeredCount = answeredIds.length;
  const correctCount = answeredIds.filter((id) => progress.answers[id]?.isCorrect).length;
  const wrongCount = answeredCount - correctCount;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const ch5Total = ALL_QUESTIONS.filter((q) => q.chapter === 'ch5').length;
  const ch6Total = ALL_QUESTIONS.filter((q) => q.chapter === 'ch6').length;
  const examSetTotal = ALL_QUESTIONS.filter((q) => Boolean(q.examSetId)).length;
  const examTotal = ALL_QUESTIONS.filter((q) => q.sourceType === 'final_exam_yt').length;

  const topicStats = computeOverallTopicStats(ALL_QUESTIONS, progress.answers);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = onImport(text);
    setNotice(res);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Hero section */}
      <section className="surface rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Luyện trắc nghiệm Nhập môn Mạch số (PH002)
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Ngân hàng <strong className="text-[var(--text-primary)]">{totalQuestions} câu hỏi</strong> tổng hợp
              và kiểm chứng từ 6 file slide Chương 5–6 của UIT-CE cùng 8 video giải đề thi cuối kỳ &amp; bài giảng
              trên kênh Duong Computing. Mọi câu có sơ đồ mạch, giải thích từng bước và dẫn nguồn rõ ràng.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={onOpenLearn}
                className="focus-ring inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Vào Học &amp; Chơi (8 chặng · {Object.keys(progress.learn.completedStages).length}/8)
              </button>
              <button
                type="button"
                onClick={() => onStartOfficialExam('ex-2526-hk1')}
                className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
              >
                <ClipboardCheck className="h-4 w-4" />
                Làm đề HK1 2025–2026
              </button>
              <button
                type="button"
                onClick={() => onQuickPractice({ chapter: 'ch5', sourceType: 'all', status: 'all' })}
                className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
              >
                Ôn Chương 5 ({ch5Total} câu)
              </button>
              <button
                type="button"
                onClick={() => onQuickPractice({ chapter: 'ch6', sourceType: 'all', status: 'all' })}
                className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
              >
                Ôn Chương 6 ({ch6Total} câu)
              </button>
              {wrongCount > 0 && (
                <button
                  type="button"
                  onClick={() => onQuickPractice({ status: 'wrong', chapter: 'all', sourceType: 'all' })}
                  className="focus-ring inline-flex items-center gap-2 rounded-lg border border-[var(--err)]/40 bg-[var(--err-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--err)]"
                >
                  <AlertCircle className="h-4 w-4" />
                  Ôn lại câu sai ({wrongCount})
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0 lg:w-72">
            <StatTile label="Đã luyện" value={`${answeredCount}/${totalQuestions}`} />
            <StatTile label="Tỷ lệ đúng" value={answeredCount > 0 ? `${accuracy}%` : '—'} tone={accuracy >= 70 && answeredCount > 0 ? 'ok' : undefined} />
            <StatTile label="Câu sai" value={String(wrongCount)} tone={wrongCount > 0 ? 'err' : undefined} />
            <StatTile label="Gắn cờ" value={String(progress.flaggedIds.length)} tone={progress.flaggedIds.length > 0 ? 'warn' : undefined} />
          </div>
        </div>
      </section>

      {/* Exam sets */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Đề thi cuối kỳ thật ({examSetTotal} câu trong {EXAM_SETS.length} bộ đề)
          </h2>
          <button
            type="button"
            onClick={() => onQuickPractice({ sourceType: 'final_exam_yt', chapter: 'all', status: 'all' })}
            className="focus-ring text-sm font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1"
          >
            Luyện tất cả câu đề thi ({examTotal} câu) <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {EXAM_SETS.map((ex) => {
            const setQuestions = ALL_QUESTIONS.filter((q) => q.examSetId === ex.id);
            const done = setQuestions.filter((q) => progress.answers[q.id]).length;
            return (
              <div key={ex.id} className="surface rounded-xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[var(--accent)]">
                      {ex.shortTitle}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {setQuestions.length} câu · {ex.durationMinutes} phút
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-[var(--text-primary)] leading-snug">
                    {ex.title}
                  </h3>
                  {ex.note && (
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">{ex.note}</p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-color)]">
                  <span className="text-xs text-[var(--text-secondary)]">
                    Tiến độ: {done}/{setQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStartOfficialExam(ex.id)}
                    className="focus-ring rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
                  >
                    Vào thi thử
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Topic progress */}
      <section className="surface rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Mức độ nắm bài theo chuyên đề
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Dữ liệu thật lưu tại trình duyệt của bạn (localStorage)
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {topicStats.map((st) => {
            const pct = st.answered > 0 ? st.accuracy : 0;
            return (
              <button
                key={st.topic}
                type="button"
                onClick={() =>
                  onQuickPractice({ chapter: st.chapter, sourceType: 'all', status: 'all' })
                }
                className="focus-ring text-left surface-subtle rounded-lg p-3.5 hover:border-[var(--accent)] transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{st.topic}</span>
                  <span className="text-xs font-mono text-[var(--text-secondary)]">
                    {st.answered > 0 ? `${st.correct}/${st.answered} (${pct}%)` : `0/${st.total} câu`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--border-color)] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      st.answered === 0
                        ? 'w-0'
                        : pct >= 75
                          ? 'bg-[var(--ok)]'
                          : pct >= 50
                            ? 'bg-[var(--warn)]'
                            : 'bg-[var(--err)]'
                    }`}
                    style={{ width: `${st.answered > 0 ? Math.max(pct, 4) : 0}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{st.chapter === 'ch5' ? 'Chương 5 — Mạch tổ hợp' : 'Chương 6 — Mạch tuần tự'}</span>
                  <span>{st.answered}/{st.total} đã làm</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent exams & Backup */}
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="surface rounded-xl p-5 lg:col-span-2 space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Lịch sử thi thử gần đây</h2>
          {progress.examHistory.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-4">
              Chưa có lượt thi thử nào. Chọn một đề ở trên để bắt đầu làm bài tính giờ.
            </p>
          ) : (
            <div className="overflow-x-auto table-scroll">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-color)] text-left text-xs text-[var(--text-muted)]">
                    <th className="py-2 pr-3">Bài thi</th>
                    <th className="py-2 pr-3">Điểm</th>
                    <th className="py-2 pr-3">Số câu đúng</th>
                    <th className="py-2">Thời điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.examHistory.slice(0, 8).map((h) => (
                    <tr key={h.id} className="border-b border-[var(--border-color)]/60">
                      <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">{h.title}</td>
                      <td className="py-2 pr-3 font-mono font-bold text-[var(--accent)]">
                        {h.score10.toFixed(2)}/10
                      </td>
                      <td className="py-2 pr-3 font-mono text-[var(--text-secondary)]">
                        {h.correctCount}/{h.totalCount}
                      </td>
                      <td className="py-2 text-xs text-[var(--text-muted)]">
                        {new Date(h.completedAt).toLocaleString('vi-VN', {
                          timeZone: 'Asia/Ho_Chi_Minh',
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="surface rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Sao lưu &amp; dữ liệu học</h2>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Xuất tệp JSON để mang tiến độ sang thiết bị khác hoặc khôi phục khi cần.
          </p>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onExport}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Download className="h-4 w-4" />
              Xuất tiến độ (.json)
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Upload className="h-4 w-4" />
              Nhập tệp tiến độ
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleFileChange}
            />
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--err)]/40 px-3 py-2 text-sm font-medium text-[var(--err)] hover:bg-[var(--err-soft)]"
              >
                <RotateCcw className="h-4 w-4" />
                Đặt lại tiến độ
              </button>
            ) : (
              <div className="rounded-lg border border-[var(--err)]/50 bg-[var(--err-soft)] p-3 space-y-2">
                <p className="text-xs font-medium text-[var(--err)]">
                  Xóa toàn bộ câu đã làm, câu gắn cờ và lịch sử thi?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setConfirmReset(false);
                      setNotice({ ok: true, message: 'Đã đặt lại toàn bộ tiến độ về 0.' });
                    }}
                    className="focus-ring flex-1 rounded-md bg-[var(--err)] px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Xác nhận xóa
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="focus-ring flex-1 rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
          {notice && (
            <div
              className={`rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-1.5 ${
                notice.ok
                  ? 'bg-[var(--ok-soft)] text-[var(--ok)]'
                  : 'bg-[var(--err-soft)] text-[var(--err)]'
              }`}
            >
              {notice.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              {notice.message}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'ok' | 'err' | 'warn';
}) {
  const color =
    tone === 'ok'
      ? 'text-[var(--ok)]'
      : tone === 'err'
        ? 'text-[var(--err)]'
        : tone === 'warn'
          ? 'text-[var(--warn)]'
          : 'text-[var(--text-primary)]';
  return (
    <div className="surface-subtle rounded-lg px-3 py-3">
      <div className="text-[11px] text-[var(--text-muted)]">{label}</div>
      <div className={`text-xl font-extrabold font-mono mt-0.5 ${color}`}>{value}</div>
    </div>
  );
}
