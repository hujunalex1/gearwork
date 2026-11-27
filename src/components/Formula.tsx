import React from 'react';
import type { FormulaData } from '../types';

export const Formula: React.FC<{ data: FormulaData }> = ({ data }) => {
  return (
    <div className="my-5 rounded-xl border bg-sunken px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-2 text-[16px] text-foreground tabular py-1">
        <span className="font-semibold">{data.lhs}</span>
        <span>=</span>
        {data.numerator && data.denominator ? (
          <span className="inline-flex flex-col items-center leading-tight mx-1">
            <span className="px-1.5 pb-0.5 border-b border-foreground/60 text-[14px]">
              {data.numerator}
            </span>
            <span className="px-1.5 pt-0.5 text-[14px]">{data.denominator}</span>
          </span>
        ) : (
          <span>{data.latexLike}</span>
        )}
        {data.rhsNote && (
          <span className="text-[13px] text-muted-foreground ml-1">{data.rhsNote}</span>
        )}
      </div>
      {data.legend.length > 0 && (
        <div className="mt-2.5 pt-2.5 border-t flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-muted-foreground">
          {data.legend.map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              {item.colorVar && (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: item.colorVar }}
                />
              )}
              <code className="tabular font-semibold text-foreground">{item.symbol}</code>
              <span>{item.meaning}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
