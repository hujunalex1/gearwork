import React from 'react';
import { Lightbulb, AlertTriangle, Wrench, Compass } from 'lucide-react';
import type { CalloutData } from '../types';

const VARIANT_MAP = {
  intuition: {
    icon: Compass,
    colorVar: 'var(--cat-teal)',
  },
  warning: {
    icon: AlertTriangle,
    colorVar: 'var(--cat-amber)',
  },
  engineering: {
    icon: Wrench,
    colorVar: 'var(--cat-blue)',
  },
  myth: {
    icon: Lightbulb,
    colorVar: 'var(--cat-purple)',
  },
} as const;

export const Callout: React.FC<{ data: CalloutData }> = ({ data }) => {
  const cfg = VARIANT_MAP[data.variant];
  const Icon = cfg.icon;

  return (
    <div
      className="my-5 rounded-xl border px-4 py-3.5"
      style={{
        backgroundColor: `color-mix(in oklab, ${cfg.colorVar} 7%, var(--card))`,
        borderColor: `color-mix(in oklab, ${cfg.colorVar} 26%, var(--border))`,
      }}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          className="w-4 h-4 shrink-0 mt-1"
          style={{ color: cfg.colorVar }}
          strokeWidth={1.85}
        />
        <div className="space-y-1 text-[14px] leading-6">
          <div className="font-semibold text-foreground">{data.title}</div>
          <p className="text-muted-foreground">{data.body}</p>
        </div>
      </div>
    </div>
  );
};
