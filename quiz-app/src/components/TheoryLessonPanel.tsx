import React from 'react';
import { AlertTriangle, BookOpen, Lightbulb, Play, Sparkles } from 'lucide-react';
import type { TheoryLesson } from '../data/theoryLessons';

interface TheoryLessonPanelProps {
  lesson: TheoryLesson;
  onStartStage?: (stageId: string) => void;
  onPracticeTopic?: (chapter: TheoryLesson['chapter'], topic: string) => void;
  compact?: boolean;
}

export const TheoryLessonPanel: React.FC<TheoryLessonPanelProps> = ({
  lesson,
  onStartStage,
  onPracticeTopic,
  compact = false,
}) => {
  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <header className="space-y-2 pb-3 border-b border-[var(--border-color)]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-bold text-[var(--accent)]">
            {lesson.chapter === 'ch5' ? 'Chương 5 — Mạch tổ hợp' : 'Chương 6 — Mạch tuần tự'}
          </span>
          <span className="text-[var(--text-muted)]">~{lesson.readMinutes} phút đọc hiểu</span>
        </div>
        <h2 className={`${compact ? 'text-lg' : 'text-xl sm:text-2xl'} font-extrabold text-[var(--text-primary)] leading-snug`}>
          {lesson.title}
        </h2>
      </header>

      {/* Everyday analogy intro */}
      <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/60 p-4 flex items-start gap-3">
        <Lightbulb className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="space-y-1 text-sm text-[var(--text-primary)] leading-relaxed">
          <div className="font-bold text-[var(--accent)] text-xs">Hình dung dễ hiểu</div>
          <p>{lesson.introAnalogy}</p>
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {lesson.sections.map((sec) => (
          <section
            key={sec.heading}
            className="surface-subtle rounded-xl p-4 space-y-2.5"
          >
            <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
              {sec.heading}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {sec.explanation}
            </p>
            {sec.diagramText && (
              <pre className="overflow-x-auto table-scroll rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] sm:text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre">
                {sec.diagramText}
              </pre>
            )}
            {sec.points && (
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                {sec.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}
            {sec.example && (
              <div className="rounded-lg border border-[var(--ok)]/35 bg-[var(--ok-soft)] p-3 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-line">
                <strong className="text-[var(--ok)]">Ví dụ chạy thử: </strong>
                {sec.example}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Exam traps */}
      <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-4 space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--warn)]">
          <AlertTriangle className="h-4 w-4" />
          Bẫy hay gặp trong đề thi
        </div>
        <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
          {lesson.examTraps.map((trap, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono font-bold text-[var(--warn)] shrink-0">{i + 1}.</span>
              <span>{trap}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* CTAs */}
      {(onStartStage || onPracticeTopic) && (
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--border-color)]">
          {onStartStage && (
            <button
              type="button"
              onClick={() => onStartStage(lesson.stageId)}
              className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] cursor-pointer transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Vào Chặng tương tác LED (Chặng {lesson.order})
            </button>
          )}
          {onPracticeTopic && (
            <button
              type="button"
              onClick={() => onPracticeTopic(lesson.chapter, lesson.topics[lesson.topics.length - 1])}
              className="focus-ring inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Play className="h-4 w-4 text-[var(--accent)]" />
              Luyện trắc nghiệm chủ đề này
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const TheoryButtonLabel: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <>
    <BookOpen className="h-3.5 w-3.5 shrink-0" />
    <span>{compact ? 'Lý thuyết' : 'Xem lý thuyết'}</span>
  </>
);
