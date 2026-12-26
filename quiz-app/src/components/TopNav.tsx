import React from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Moon,
  PlayCircle,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';

export type NavTab = 'learn' | 'dashboard' | 'practice' | 'exam' | 'cheatsheet' | 'docs';

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  wrongCount: number;
}

const TABS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'learn', label: 'Học & Chơi', icon: Sparkles },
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
  soundEnabled,
  onToggleSound,
  wrongCount,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-surface)]/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('learn')}
          className="flex items-center gap-2.5 text-left focus-ring rounded-lg shrink-0"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white font-mono text-sm font-bold">
            01
          </span>
          <div className="leading-tight">
            <div className="font-bold text-sm sm:text-base text-[var(--text-primary)] whitespace-nowrap">
              Ôn thi Mạch số
            </div>
            <div className="text-[11px] text-[var(--text-muted)] font-mono whitespace-nowrap">
              PH002 · Chương 5, 6 &amp; Đề cuối kỳ
            </div>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-0.5 lg:gap-1" aria-label="Điều hướng chính">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`focus-ring relative flex items-center gap-1.5 rounded-lg px-2.5 lg:px-3 py-2 text-xs lg:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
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

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh tương tác' : 'Bật âm thanh tương tác'}
            title={soundEnabled ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
            className={`focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] cursor-pointer transition-colors ${
              soundEnabled
                ? 'text-[var(--accent)] hover:bg-[var(--bg-subtle)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Chuyển sang nền tối' : 'Chuyển sang nền sáng'}
            className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile compact 6-tab bar — all tabs visible with zero clipping */}
      <nav className="md:hidden border-t border-[var(--border-color)] px-1 py-1.5 grid grid-cols-6 gap-0.5" aria-label="Điều hướng di động">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          const mobileLabel = t.id === 'learn' ? 'Học' : t.id === 'dashboard' ? 'Tổng' : t.id === 'practice' ? 'Luyện' : t.id === 'exam' ? 'Thi' : t.id === 'cheatsheet' ? 'Tra cứu' : 'Tài liệu';
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`focus-ring flex flex-col items-center justify-center rounded-lg px-0.5 py-1.5 text-[10px] font-semibold leading-tight min-w-0 ${
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5 shrink-0" />
              <span className="truncate max-w-full">{mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
