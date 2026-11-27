import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw } from 'lucide-react';
import type { QuizData } from '../types';

const LETTERS = ['A', 'B', 'C', 'D'];

export const InlineQuiz: React.FC<{ quiz: QuizData }> = ({ quiz }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isCorrect = selected === quiz.correctIndex;

  return (
    <div className="my-6 rounded-xl border bg-card overflow-hidden">
      <div className="px-4 py-3 border-b flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
          <HelpCircle className="w-4 h-4" strokeWidth={1.75} />
          <span>随堂小测</span>
        </div>
        {answered && (
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重做</span>
          </button>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div className="text-[15px] font-medium leading-6 text-foreground">
          {quiz.question}
        </div>
        <div className="space-y-2">
          {quiz.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const isRight = idx === quiz.correctIndex;

            let borderStyle = 'border hover:border-foreground/40 bg-card';
            if (answered) {
              if (isRight) {
                borderStyle = 'border-[var(--cat-green)] bg-[color-mix(in_oklab,var(--cat-green)_8%,transparent)]';
              } else if (isPicked) {
                borderStyle = 'border-[var(--cat-red)] bg-[color-mix(in_oklab,var(--cat-red)_8%,transparent)]';
              } else {
                borderStyle = 'border opacity-60 bg-card';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => setSelected(idx)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg transition-colors flex items-start justify-between gap-3 ${borderStyle} ${
                  answered ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex items-start gap-2.5 text-[14px] leading-6 text-foreground">
                  <span className="tabular font-semibold text-muted-foreground shrink-0">
                    {LETTERS[idx]}.
                  </span>
                  <span>{opt}</span>
                </div>
                {answered && isRight && (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-1"
                    style={{ color: 'var(--cat-green)' }}
                  />
                )}
                {answered && isPicked && !isRight && (
                  <XCircle
                    className="w-4 h-4 shrink-0 mt-1"
                    style={{ color: 'var(--cat-red)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {answered && (
        <div className="px-4 py-3 border-t bg-sunken text-[13px] leading-6 text-muted-foreground">
          <span
            className="font-semibold mr-1.5"
            style={{ color: isCorrect ? 'var(--cat-green)' : 'var(--cat-red)' }}
          >
            {isCorrect ? '答对了！' : `正确答案是 ${LETTERS[quiz.correctIndex]}。`}
          </span>
          {quiz.explanation}
        </div>
      )}
    </div>
  );
};
