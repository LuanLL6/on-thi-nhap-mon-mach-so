import { useEffect, useState } from 'react';
import { CheatSheetView } from './components/CheatSheetView';
import { DashboardView } from './components/DashboardView';
import { DocsView } from './components/DocsView';
import { ExamSimView } from './components/ExamSimView';
import { LearnView } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import { TopNav, type NavTab } from './components/TopNav';
import { ALL_QUESTIONS } from './data/questions';
import type { QuestionChapter } from './data/types';
import { useQuizProgress } from './hooks/useQuizProgress';
import type { QuizFilter } from './utils/quizLogic';

const DEFAULT_FILTER: QuizFilter = {
  chapter: 'all',
  topic: 'all',
  sourceType: 'all',
  difficulty: 'all',
  status: 'all',
  search: '',
};

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('learn');
  const [filter, setFilter] = useState<QuizFilter>(DEFAULT_FILTER);
  const [pinnedIds, setPinnedIds] = useState<string[] | null>(null);
  const [initialExamSetId, setInitialExamSetId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const {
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
  } = useQuizProgress();

  const wrongCount = ALL_QUESTIONS.filter((q) => {
    const rec = state.answers[q.id];
    return rec && !rec.isCorrect;
  }).length;

  const handleQuickPractice = (opts: Partial<QuizFilter>) => {
    setPinnedIds(null);
    setFilter({ ...DEFAULT_FILTER, ...opts });
    setActiveTab('practice');
  };

  const handleOpenPracticeTopic = (chapter: QuestionChapter, topic: string) => {
    setPinnedIds(null);
    setFilter({ ...DEFAULT_FILTER, chapter, topic });
    setActiveTab('practice');
  };

  const handleStartOfficialExam = (examSetId: string) => {
    setInitialExamSetId(examSetId);
    setActiveTab('exam');
  };

  const handleReviewWrongIds = (ids: string[]) => {
    setPinnedIds(ids);
    setActiveTab('practice');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        soundEnabled={state.soundEnabled}
        onToggleSound={toggleSound}
        wrongCount={wrongCount}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {activeTab === 'learn' && (
          <LearnView
            learn={state.learn}
            soundEnabled={state.soundEnabled}
            onCompleteStage={recordStageCompletion}
            onOpenPracticeTopic={handleOpenPracticeTopic}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            progress={state}
            onQuickPractice={handleQuickPractice}
            onStartOfficialExam={handleStartOfficialExam}
            onOpenLearn={() => setActiveTab('learn')}
            onExport={exportProgressJson}
            onImport={importProgressJson}
            onReset={resetProgress}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            filter={filter}
            onChangeFilter={setFilter}
            progress={state}
            onRecordAnswer={recordAnswer}
            onToggleFlag={toggleFlag}
            pinnedIds={pinnedIds}
            onClearPinned={() => setPinnedIds(null)}
          />
        )}

        {activeTab === 'exam' && (
          <ExamSimView
            initialExamSetId={initialExamSetId}
            onClearInitialExam={() => setInitialExamSetId(null)}
            onRecordAnswer={recordAnswer}
            onAddExamAttempt={addExamAttempt}
            onReviewWrongIds={handleReviewWrongIds}
          />
        )}

        {activeTab === 'cheatsheet' && <CheatSheetView />}
        {activeTab === 'docs' && <DocsView />}
      </main>

      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)]/80 py-4 text-center text-xs text-[var(--text-muted)]">
        <div className="mx-auto max-w-6xl px-4">
          PH002 — Nhập môn Mạch số · Học &amp; Chơi 8 chặng LED, 151 câu trắc nghiệm &amp; tổng hợp slide UIT-CE + Duong Computing
        </div>
      </footer>
    </div>
  );
}

export default App;
