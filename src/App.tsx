import { useEffect, useRef, useState } from 'react';
import { Menu, PanelLeftOpen, Search } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';
import { useLearningState } from './hooks/useLearningState';
import { useHashRoute } from './hooks/useHashRoute';
import { getLessonBySlug, LESSONS } from './data/curriculum';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { ToolsPage } from './pages/ToolsPage';
import { PartsPage } from './pages/PartsPage';
import { GlossaryPage } from './pages/GlossaryPage';

export function App() {
  const { route, navigate } = useHashRoute();
  const {
    completedLessons,
    toggleLessonComplete,
    isCompleted,
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
  } = useLearningState();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  // Scroll to top and close mobile drawer when route changes
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
    mainRef.current?.scrollTo({ top: 0 });
  }, [route]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentLesson =
    route.name === 'lesson' ? getLessonBySlug(route.slug) ?? LESSONS[0] : null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar
        route={route}
        navigate={navigate}
        completedLessons={completedLessons}
        theme={theme}
        setTheme={setTheme}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div ref={mainRef} className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Sticky Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-12 bg-background/95 backdrop-blur-sm border-b">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-1.5 rounded-md hover:bg-muted text-foreground cursor-pointer"
              aria-label="打开菜单"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-semibold text-[15px] text-foreground cursor-pointer"
            >
              Gearwork 车构志
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border bg-card text-[12.5px] text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>搜索</span>
          </button>
        </header>

        {/* Desktop Collapsed Sidebar Top Bar (rendered in normal flow so it never overlaps content) */}
        {sidebarCollapsed && (
          <header className="hidden lg:flex sticky top-0 z-30 items-center justify-between px-6 h-12 bg-background/95 backdrop-blur-sm border-b">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border bg-card text-[12.5px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                title="展开侧边栏"
              >
                <PanelLeftOpen className="w-4 h-4" />
                <span>展开目录</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="font-semibold text-[14.5px] text-foreground cursor-pointer"
              >
                Gearwork · 车构志
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border bg-card text-[12.5px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>搜索</span>
              <kbd className="text-[11px] font-mono px-1 rounded border bg-sunken text-faint-foreground">
                ⌘K
              </kbd>
            </button>
          </header>
        )}

        {/* Main View */}
        <main className="flex-1 pb-16">
          {route.name === 'home' && (
            <HomePage navigate={navigate} completedLessons={completedLessons} />
          )}
          {route.name === 'lesson' && currentLesson && (
            <LessonPage
              lesson={currentLesson}
              navigate={navigate}
              isCompleted={isCompleted(currentLesson.slug)}
              onToggleComplete={toggleLessonComplete}
            />
          )}
          {route.name === 'tools' && <ToolsPage />}
          {route.name === 'parts' && <PartsPage navigate={navigate} />}
          {route.name === 'glossary' && <GlossaryPage navigate={navigate} />}
        </main>
      </div>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        navigate={navigate}
      />
    </div>
  );
}

export default App;
