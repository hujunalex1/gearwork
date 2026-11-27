import React from 'react';
import { FlaskConical, RotateCcw } from 'lucide-react';

export interface LabMetric {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  dotColor?: string;
}

interface LabShellProps {
  title: string;
  instruction?: string;
  onReset: () => void;
  stage: React.ReactNode;
  controls: React.ReactNode;
  metrics?: LabMetric[];
  summary?: React.ReactNode;
  compact?: boolean;
}

export const LabShell: React.FC<LabShellProps> = ({
  title,
  instruction,
  onReset,
  stage,
  controls,
  metrics,
  summary,
  compact = false,
}) => {
  return (
    <figure
      data-lab="true"
      className={`rounded-xl border bg-card overflow-hidden ${
        compact ? 'my-0' : 'my-7'
      }`}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b bg-card">
        <div className="flex items-center gap-2 min-w-0">
          <FlaskConical className="w-4 h-4 text-muted-foreground shrink-0" strokeWidth={1.75} />
          <span className="text-[13px] font-medium text-foreground truncate">{title}</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-muted transition-colors cursor-pointer shrink-0"
          title="恢复初始值"
        >
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>恢复初始值</span>
        </button>
      </div>

      {/* Optional 1-sentence instruction */}
      {instruction && !compact && (
        <div className="px-4 py-2.5 text-[13px] leading-5 text-muted-foreground border-b bg-card">
          {instruction}
        </div>
      )}

      {/* Sunken visual stage */}
      <div className="bg-sunken border-b px-3 py-3 sm:px-4 sm:py-4">
        {stage}
      </div>

      {/* Controls */}
      <div className="px-4 py-3.5 border-b bg-card space-y-3">
        {controls}
      </div>

      {/* Live metric strip */}
      {metrics && metrics.length > 0 && (
        <div
          className={`grid gap-px bg-border border-b ${
            metrics.length === 2
              ? 'grid-cols-2'
              : metrics.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {metrics.map((m, idx) => (
            <div key={idx} className="bg-card px-3.5 py-2.5">
              <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                {m.dotColor && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: m.dotColor }}
                  />
                )}
                <span className="truncate">{m.label}</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="tabular text-[17px] font-semibold text-foreground tracking-tight">
                  {m.value}
                </span>
                {m.unit && (
                  <span className="text-[12px] text-muted-foreground">{m.unit}</span>
                )}
              </div>
              {m.sub && (
                <div className="text-[11px] text-faint-foreground mt-0.5 truncate">{m.sub}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Dynamic natural-language summary */}
      {summary && (
        <figcaption className="px-4 py-2.5 text-[13px] leading-5 text-muted-foreground bg-card">
          {summary}
        </figcaption>
      )}
    </figure>
  );
};
