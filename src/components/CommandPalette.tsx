import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, BookOpen, Wrench, Layers, FileText, ArrowRight } from 'lucide-react';
import { LESSONS, STAGES } from '../data/curriculum';
import { PARTS } from '../data/parts';
import { GLOSSARY } from '../data/glossary';

interface SearchEntry {
  id: string;
  group: '课程' | '工具箱' | '结构速查' | '术语表';
  title: string;
  sub: string;
  path: string;
  keywords: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  navigate: (path: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  navigate,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<SearchEntry[]>(() => {
    const lessonItems: SearchEntry[] = LESSONS.map((l) => {
      const stage = STAGES.find((s) => s.id === l.stageId);
      return {
        id: `lesson-${l.slug}`,
        group: '课程',
        title: l.title,
        sub: `${stage?.numberLabel ?? ''} · ${l.summary}`,
        path: `/learn/${l.slug}`,
        keywords: `${l.title} ${l.shortTitle} ${l.keyPoints.join(' ')} ${l.summary}`,
      };
    });

    const toolItems: SearchEntry[] = [
      {
        id: 'tool-ratio',
        group: '工具箱',
        title: '挡位传动比与理论车速计算器',
        sub: '输入轮胎规格、主减速比与挡位齿比，计算极速与巡航转速',
        path: '/tools',
        keywords: '齿轮比 车速 轮胎 转速 主减速比',
      },
      {
        id: 'tool-power',
        group: '工具箱',
        title: '功率、扭矩与转速换算器',
        sub: 'P = T × n / 9549，kW / PS / HP 同步换算',
        path: '/tools',
        keywords: '功率 马力 扭矩 千瓦 牛米',
      },
      {
        id: 'tool-brake',
        group: '工具箱',
        title: '制动距离与反应距离标尺',
        sub: '根据车速、反应时间与路面附着系数估算总停车距离',
        path: '/tools',
        keywords: '刹车 制动 附着系数 冰雪 雨地',
      },
      {
        id: 'tool-energy',
        group: '工具箱',
        title: '油耗 / 电耗与每公里成本换算器',
        sub: '直观对比燃油车与纯电车百公里能耗与单公里费用',
        path: '/tools',
        keywords: '油耗 电耗 续航 成本',
      },
    ];

    const partItems: SearchEntry[] = PARTS.map((p) => ({
      id: `part-${p.id}`,
      group: '结构速查',
      title: `${p.name} (${p.enName})`,
      sub: p.role,
      path: '/parts',
      keywords: `${p.name} ${p.enName} ${p.category} ${p.role}`,
    }));

    const glossaryItems: SearchEntry[] = GLOSSARY.map((g) => ({
      id: `gloss-${g.id}`,
      group: '术语表',
      title: `${g.term} · ${g.enTerm}`,
      sub: g.definition,
      path: '/glossary',
      keywords: `${g.term} ${g.enTerm} ${g.definition}`,
    }));

    return [...lessonItems, ...toolItems, ...partItems, ...glossaryItems];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const selectItem = (item: SearchEntry) => {
    navigate(item.path);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      selectItem(results[activeIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const IconMap = {
    课程: FileText,
    工具箱: Wrench,
    结构速查: Layers,
    术语表: BookOpen,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-xl rounded-xl border bg-popover shadow-xl overflow-hidden"
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索课程、结构部件、工具或汽车术语…"
            className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-faint-foreground focus:outline-none"
          />
          <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded border text-faint-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-muted-foreground">
              没有找到与 “{query}” 匹配的内容
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = IconMap[item.group];
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectItem(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    active ? 'bg-muted' : 'hover:bg-muted/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-medium text-foreground truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-sunken border text-faint-foreground shrink-0">
                          {item.group}
                        </span>
                      </div>
                      <div className="text-[12px] text-muted-foreground truncate mt-0.5">
                        {item.sub}
                      </div>
                    </div>
                  </div>
                  {active && <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
