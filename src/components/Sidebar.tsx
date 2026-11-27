import React from 'react';
import {
  Search,
  Home,
  Wrench,
  BookOpen,
  Layers,
  PanelLeftClose,
  Sun,
  Moon,
  Check,
  Flame,
  Cog,
  Compass,
  Cpu,
  X,
  type LucideIcon,
} from 'lucide-react';
import { STAGES, LESSONS } from '../data/curriculum';
import type { LabId, StageMeta } from '../types';
import type { Route } from '../hooks/useHashRoute';

interface SidebarProps {
  route: Route;
  navigate: (path: string) => void;
  completedLessons: LabId[];
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  onOpenSearch: () => void;
}

const STAGE_ICONS: Record<StageMeta['iconName'], LucideIcon> = {
  Flame,
  Cog,
  Compass,
  Cpu,
};

export const Sidebar: React.FC<SidebarProps> = ({
  route,
  navigate,
  completedLessons,
  theme,
  setTheme,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onOpenSearch,
}) => {
  const go = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
      active
        ? 'bg-muted font-medium text-foreground'
        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
    }`;

  const content = (
    <div className="flex flex-col h-full bg-sunken border-r select-none">
      {/* Header */}
      <div className="h-13 px-3.5 flex items-center justify-between border-b shrink-0">
        <button
          type="button"
          onClick={() => go('/')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <span className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
            </svg>
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-foreground">
            Gearwork
          </span>
          <span className="text-[11px] text-faint-foreground font-normal">车构志</span>
        </button>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="hidden lg:inline-flex p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          title="收起侧边栏"
        >
          <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          aria-label="关闭菜单"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable menu */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {/* Search & Utility Links */}
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSearch();
            }}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13.5px] text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Search className="w-4 h-4" strokeWidth={1.75} />
              <span>搜索</span>
            </span>
            <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded border bg-card text-faint-foreground">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => go('/')}
            className={navItemClass(route.name === 'home')}
          >
            <Home className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>首页</span>
          </button>

          <button
            type="button"
            onClick={() => go('/tools')}
            className={navItemClass(route.name === 'tools')}
          >
            <Wrench className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>工具箱</span>
          </button>

          <button
            type="button"
            onClick={() => go('/parts')}
            className={navItemClass(route.name === 'parts')}
          >
            <Layers className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>结构速查</span>
          </button>

          <button
            type="button"
            onClick={() => go('/glossary')}
            className={navItemClass(route.name === 'glossary')}
          >
            <BookOpen className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>术语表</span>
          </button>
        </div>

        {/* Stages & Lessons */}
        <div className="space-y-4 pt-2 border-t">
          {STAGES.map((stage) => {
            const stageLessons = LESSONS.filter((l) => l.stageId === stage.id);
            const doneCount = stageLessons.filter((l) =>
              completedLessons.includes(l.slug)
            ).length;
            const StageIcon = STAGE_ICONS[stage.iconName];

            return (
              <div key={stage.id} className="space-y-1">
                <div className="px-2.5 flex items-center justify-between text-[12px] font-medium text-faint-foreground">
                  <span className="flex items-center gap-1.5 truncate">
                    <StageIcon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">
                      {stage.numberLabel} · {stage.title}
                    </span>
                  </span>
                  <span className="tabular shrink-0 ml-2">
                    {doneCount}/{stageLessons.length}
                  </span>
                </div>

                <div className="space-y-0.5">
                  {stageLessons.map((lesson) => {
                    const done = completedLessons.includes(lesson.slug);
                    const active = route.name === 'lesson' && route.slug === lesson.slug;

                    return (
                      <button
                        key={lesson.slug}
                        type="button"
                        onClick={() => go(`/learn/${lesson.slug}`)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer text-left ${
                          active
                            ? 'bg-muted font-medium text-foreground'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                        }`}
                      >
                        {done ? (
                          <span
                            className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-white"
                            style={{ backgroundColor: 'var(--cat-green)' }}
                          >
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        ) : (
                          <span
                            className={`w-4 h-4 rounded-full border shrink-0 ${
                              active ? 'border-foreground' : 'border-input'
                            }`}
                          />
                        )}
                        <span className="truncate">{lesson.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t space-y-2.5 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[12px] text-muted-foreground">
            <span>学习进度</span>
            <span className="tabular font-medium text-foreground">
              {completedLessons.length} / {LESSONS.length} 课
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${(completedLessons.length / LESSONS.length) * 100}%`,
                backgroundColor: 'var(--cat-green)',
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] text-faint-foreground">互动汽车构造</span>
          <div
            role="radiogroup"
            aria-label="主题切换"
            className="inline-flex rounded-lg border bg-card p-0.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'light'}
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                theme === 'light'
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="浅色模式"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'dark'}
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                theme === 'dark'
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="深色模式"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 overflow-hidden ${
          collapsed ? 'w-0 border-r-0' : 'w-[264px]'
        }`}
      >
        <div className="w-[264px] h-full">{content}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[276px] max-w-[85vw] h-full z-10">{content}</div>
        </div>
      )}
    </>
  );
};
