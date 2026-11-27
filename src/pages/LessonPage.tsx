import React from 'react';
import { Clock, Check, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { LESSONS, STAGES } from '../data/curriculum';
import { ExplainerPlayer } from '../components/ExplainerPlayer';
import { LabRenderer } from '../labs';
import { InlineQuiz } from '../components/InlineQuiz';
import { Callout } from '../components/Callout';
import { Formula } from '../components/Formula';
import { DataTable } from '../components/DataTable';
import type { LabId, LessonData } from '../types';

interface LessonPageProps {
  lesson: LessonData;
  navigate: (path: string) => void;
  isCompleted: boolean;
  onToggleComplete: (slug: LabId) => void;
}

export const LessonPage: React.FC<LessonPageProps> = ({
  lesson,
  navigate,
  isCompleted,
  onToggleComplete,
}) => {
  const stage = STAGES.find((s) => s.id === lesson.stageId);
  const stageLessons = LESSONS.filter((l) => l.stageId === lesson.stageId);
  const currentIdx = LESSONS.findIndex((l) => l.slug === lesson.slug);
  const prevLesson = currentIdx > 0 ? LESSONS[currentIdx - 1] : null;
  const nextLesson = currentIdx < LESSONS.length - 1 ? LESSONS[currentIdx + 1] : null;

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
      {/* Breadcrumb */}
      <div className="text-[13px] text-muted-foreground mb-2">
        {stage?.numberLabel} · {stage?.title} / 第 {lesson.orderInStage} 课，共 {stageLessons.length} 课
      </div>

      {/* H1 */}
      <h1 className="text-[26px] sm:text-[28px] leading-[1.35] font-bold tracking-tight text-foreground">
        {lesson.title}
      </h1>

      {/* Difficulty & Time */}
      <div className="flex flex-wrap items-center gap-3 mt-3 mb-6">
        <span
          className="text-[12px] font-medium px-2.5 py-0.5 rounded-full"
          style={{
            color: lesson.difficulty === '入门' ? 'var(--cat-green)' : 'var(--cat-amber)',
            backgroundColor:
              lesson.difficulty === '入门'
                ? 'color-mix(in oklab, var(--cat-green) 12%, transparent)'
                : 'color-mix(in oklab, var(--cat-amber) 12%, transparent)',
          }}
        >
          {lesson.difficulty}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span>约 {lesson.durationMin} 分钟</span>
        </span>
        {isCompleted && (
          <span
            className="inline-flex items-center gap-1 text-[12px] font-medium"
            style={{ color: 'var(--cat-green)' }}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>已完成</span>
          </span>
        )}
      </div>

      {/* 16:9 Interactive Animated Explainer */}
      <ExplainerPlayer
        key={lesson.slug}
        slug={lesson.slug}
        title={lesson.title}
        duration={lesson.explainerDuration}
        cues={lesson.explainerCues}
      />

      {/* Prose & Inline Interactive Blocks */}
      <div className="space-y-4 text-[16px] leading-[1.7] text-foreground">
        {lesson.blocks.map((block, i) => {
          switch (block.type) {
            case 'heading':
              return (
                <h2
                  key={i}
                  className="text-[19px] sm:text-[20px] font-bold tracking-tight text-foreground pt-4 pb-0.5"
                >
                  {block.text}
                </h2>
              );
            case 'paragraph':
              return (
                <p key={i} className="text-foreground/90">
                  {block.text}
                </p>
              );
            case 'table':
              return <DataTable key={i} data={block.data} />;
            case 'lab':
              return <LabRenderer key={`${lesson.slug}-lab-${i}`} labId={block.labId} />;
            case 'callout':
              return <Callout key={i} data={block.data} />;
            case 'formula':
              return <Formula key={i} data={block.data} />;
            case 'quiz':
              return <InlineQuiz key={block.data.id} quiz={block.data} />;
          }
        })}
      </div>

      {/* Summary Takeaway Bullets */}
      <section className="mt-10 rounded-xl border bg-sunken p-5 space-y-2.5">
        <h2 className="text-[16px] font-bold text-foreground">本课小结</h2>
        <ul className="space-y-1.5 text-[14.5px] leading-6 text-muted-foreground">
          {lesson.takeaways.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span
                className="w-1.5 h-1.5 rounded-full mt-2.5 shrink-0"
                style={{ backgroundColor: 'var(--cat-blue)' }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Completion Toggle & Prev/Next Footer */}
      <footer className="mt-8 pt-6 border-t space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onToggleComplete(lesson.slug)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-medium transition-colors cursor-pointer ${
              isCompleted
                ? 'border bg-card text-muted-foreground hover:text-foreground'
                : 'bg-primary text-primary-foreground hover:opacity-90'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>{isCompleted ? '标记为未学' : '完成本课'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-[13px] text-muted-foreground hover:text-foreground cursor-pointer"
          >
            返回课程目录
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => navigate(`/learn/${prevLesson.slug}`)}
              className="flex flex-col items-start gap-1 rounded-xl border bg-card px-4 py-3 text-left hover:bg-muted/60 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>上一课</span>
              </span>
              <span className="text-[14px] font-medium text-foreground">
                {prevLesson.shortTitle}
              </span>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextLesson && (
            <button
              type="button"
              onClick={() => navigate(`/learn/${nextLesson.slug}`)}
              className="flex flex-col items-end gap-1 rounded-xl border bg-card px-4 py-3 text-right hover:bg-muted/60 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <span>下一课</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </span>
              <span className="text-[14px] font-medium text-foreground">
                {nextLesson.shortTitle}
              </span>
            </button>
          )}
        </div>
      </footer>
    </article>
  );
};
