import React, { useState, useMemo } from 'react';
import { BookOpen, Search, ArrowRight } from 'lucide-react';
import { GLOSSARY } from '../data/glossary';
import { LabSegmentedControl } from '../components/LabControls';
import type { GlossaryEntry } from '../types';

type GlossCat = '全部' | GlossaryEntry['category'];

export const GlossaryPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<GlossCat>('全部');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((item) => {
      if (cat !== '全部' && item.category !== cat) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.enTerm.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q)
      );
    });
  }, [query, cat]);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
          <BookOpen className="w-4 h-4" />
          <span>工程概念字典</span>
        </div>
        <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-foreground">
          汽车构造术语表
        </h1>
        <p className="text-[14.5px] text-muted-foreground">
          收录 {GLOSSARY.length} 条汽车机械与电子核心术语，支持中英文搜索与一键跳转互动实验台。
        </p>
      </header>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="过滤中英文术语或公式…"
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border bg-card text-[13.5px] text-foreground placeholder:text-faint-foreground focus:outline-none focus:border-foreground"
          />
        </div>

        <LabSegmentedControl
          value={cat}
          onChange={setCat}
          options={[
            { value: '全部', label: '全部' },
            { value: '动力', label: '动力' },
            { value: '传动', label: '传动' },
            { value: '底盘', label: '底盘' },
            { value: '车身电子', label: '车身电子' },
          ]}
        />
      </div>

      <div className="divide-y rounded-xl border bg-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-[13.5px] text-muted-foreground">
            未找到匹配 “{query}” 的术语
          </div>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-semibold text-[15.5px] text-foreground">{item.term}</span>
                  <span className="text-[12.5px] font-mono text-faint-foreground">{item.enTerm}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-sunken border text-muted-foreground">
                  {item.category}
                </span>
              </div>
              <p className="text-[14px] leading-6 text-muted-foreground">{item.definition}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px]">
                <code className="tabular px-2 py-0.5 rounded bg-sunken border text-foreground/90">
                  {item.formulaOrRange}
                </code>
                <button
                  type="button"
                  onClick={() => navigate(`/learn/${item.lessonSlug}`)}
                  className="inline-flex items-center gap-1 font-medium text-foreground hover:underline cursor-pointer"
                >
                  <span>去实验台看看</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
