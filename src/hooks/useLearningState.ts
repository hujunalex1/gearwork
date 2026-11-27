import { useState, useEffect, useCallback } from 'react';
import type { LabId } from '../types';

const COMPLETED_KEY = 'gearwork_completed_lessons_v1';
const THEME_KEY = 'gearwork_theme';
const SIDEBAR_KEY = 'gearwork_sidebar_collapsed';

export function useLearningState() {
  const [completedLessons, setCompletedLessons] = useState<LabId[]>(() => {
    try {
      const raw = localStorage.getItem(COMPLETED_KEY);
      return raw ? (JSON.parse(raw) as LabId[]) : [];
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedLessons));
    } catch {
      // ignore
    }
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  const toggleLessonComplete = useCallback((slug: LabId) => {
    setCompletedLessons((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }, []);

  const isCompleted = useCallback(
    (slug: LabId) => completedLessons.includes(slug),
    [completedLessons]
  );

  return {
    completedLessons,
    toggleLessonComplete,
    isCompleted,
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
  };
}
