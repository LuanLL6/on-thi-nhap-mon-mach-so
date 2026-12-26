import React from 'react';
import { BookOpen, ClipboardCheck, FileText, LayoutDashboard, Moon, PlayCircle, Sun } from 'lucide-react';

export type NavTab = 'dashboard' | 'practice' | 'exam' | 'cheatsheet' | 'docs';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  wrongCount: number;
}

const TABS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'practice', label: 'Luyện tập', icon: PlayCircle },
  { id: 'exam', label: 'Thi thử', icon: ClipboardCheck },
  { id: 'cheatsheet', label: 'Tra cứu', icon: BookOpen },
  { id: 'docs', label: 'Tài liệu', icon: FileText },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  wrongCount,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-2.5 text-left focus-ring rounded-lg shrink-0"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white font-mono text-sm font-bold">
            01
          </span>
          <div className="leading-tight">
            <div className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
              Ôn thi Mạch số
            </div>
            <div className="text-[11px] text-[var(--text-muted)] font-mono">
              PH002 · Chương 5, 6 &amp; Đề cuối kỳ
            </div>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1" aria-label="Điều hướng chính">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`focus-ring relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
                {t.id === 'practice' && wrongCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-[var(--err)] px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {wrongCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Chuyển sang nền tối' : 'Chuyển sang nền sáng'}
          className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile horizontal tab bar */}
      <nav className="md:hidden border-t border-[var(--border-color)] px-2 py-1.5 flex items-center justify-between gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`focus-ring flex flex-col items-center justify-center rounded-lg px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap flex-1 min-w-[64px] ${
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
