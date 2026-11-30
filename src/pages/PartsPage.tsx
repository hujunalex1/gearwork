import React, { useState } from 'react';
import { Layers, ArrowRight } from 'lucide-react';
import { PARTS } from '../data/parts';
import { LabSegmentedControl } from '../components/LabControls';
import type { PartEntry } from '../types';

type CatFilter = '全部' | PartEntry['category'];

const PartThumbnail: React.FC<{ id: string }> = ({ id }) => {
  // Clean geometric vector glyph per automotive part category
  switch (id) {
    case 'piston-conrod':
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <rect x="20" y="6" width="24" height="14" rx="2" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.5" />
          <line x1="32" y1="20" x2="32" y2="40" stroke="var(--cat-orange)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="40" r="4" fill="var(--foreground)" />
        </svg>
      );
    case 'turbo-wastegate':
    case 'intercooler':
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <circle cx="24" cy="24" r="12" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2" />
          <circle cx="42" cy="24" r="10" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2" />
          <line x1="24" y1="24" x2="42" y2="24" stroke="var(--foreground)" strokeWidth="2.5" />
        </svg>
      );
    case 'inverter':
    case 'pmsm-motor':
    case 'can-transceiver':
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <rect x="12" y="10" width="40" height="28" rx="5" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="1.8" />
          <path d="M 19 26 Q 25 14 32 26 T 45 26" fill="none" stroke="var(--cat-teal)" strokeWidth="2" />
        </svg>
      );
    case 'disc-caliper':
    case 'abs-modulator':
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <circle cx="30" cy="24" r="16" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
          <circle cx="30" cy="24" r="7" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
          <rect x="40" y="14" width="10" height="20" rx="3" fill="var(--cat-red)" />
        </svg>
      );
    case 'double-wishbone-arms':
    case 'air-spring-cdc':
    case 'ladder-frame':
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <line x1="12" y1="14" x2="52" y2="14" stroke="var(--cat-teal)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="12" y1="34" x2="52" y2="34" stroke="var(--cat-blue)" strokeWidth="3" strokeLinecap="round" />
          <line x1="18" y1="14" x2="18" y2="34" stroke="var(--foreground)" strokeWidth="2" />
          <line x1="46" y1="14" x2="46" y2="34" stroke="var(--foreground)" strokeWidth="2" />
        </svg>
      );
    case 'cvt-pulley-belt':
    case 'torque-converter':
    case 'wet-dct-pack':
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <line x1="20" y1="15" x2="44" y2="11" stroke="var(--cat-teal)" strokeWidth="2.5" />
          <line x1="20" y1="33" x2="44" y2="37" stroke="var(--cat-teal)" strokeWidth="2.5" />
          <circle cx="20" cy="24" r="9" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2.2" />
          <circle cx="44" cy="24" r="13" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 48" className="w-16 h-12 shrink-0">
          <circle cx="24" cy="24" r="11" fill="none" stroke="var(--cat-blue)" strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="42" cy="24" r="8" fill="none" stroke="var(--cat-orange)" strokeWidth="2.5" strokeDasharray="4 3" />
        </svg>
      );
  }
};

export const PartsPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const [filter, setFilter] = useState<CatFilter>('全部');

  const items = filter === '全部' ? PARTS : PARTS.filter((p) => p.category === filter);

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
          <Layers className="w-4 h-4" />
          <span>零部件结构图谱</span>
        </div>
        <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-foreground">
          核心结构速查
        </h1>
        <p className="text-[14.5px] text-muted-foreground">
          按系统分类快速查看汽车关键总成与零部件的中英文名称、作用原理和典型工程规格。
        </p>
      </header>

      <LabSegmentedControl
        value={filter}
        onChange={setFilter}
        options={[
          { value: '全部', label: `全部 (${PARTS.length})` },
          { value: '动力', label: '动力总成' },
          { value: '传动', label: '传动系统' },
          { value: '底盘', label: '底盘操控' },
          { value: '车身电子', label: '车身电子' },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((part) => (
          <div
            key={part.id}
            className="rounded-xl border bg-card p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start gap-3.5">
              <div className="rounded-lg bg-sunken border p-1.5">
                <PartThumbnail id={part.id} />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[15px] text-foreground truncate">
                    {part.name}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-sunken border text-muted-foreground shrink-0">
                    {part.category}
                  </span>
                </div>
                <div className="text-[12px] font-mono text-faint-foreground">{part.enName}</div>
                <p className="text-[13px] leading-5 text-muted-foreground pt-1">{part.role}</p>
              </div>
            </div>

            <div className="pt-2.5 border-t flex items-center justify-between gap-2 text-[12px]">
              <span className="text-faint-foreground truncate">{part.typicalSpec}</span>
              <button
                type="button"
                onClick={() => navigate(`/learn/${part.lessonSlug}`)}
                className="inline-flex items-center gap-1 font-medium text-foreground hover:underline shrink-0 cursor-pointer"
              >
                <span>对应课程</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
