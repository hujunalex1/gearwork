import React from 'react';
import {
  ArrowRight,
  Check,
  Flame,
  Cog,
  Compass,
  Cpu,
  Wrench,
  Layers,
  BookOpen,
  type LucideIcon,
} from 'lucide-react';
import { STAGES, LESSONS } from '../data/curriculum';
import { PARTS } from '../data/parts';
import { FourStrokeEngineLab } from '../labs/FourStrokeEngineLab';
import type { LabId, StageMeta } from '../types';

interface HomePageProps {
  navigate: (path: string) => void;
  completedLessons: LabId[];
}

const STAGE_ICONS: Record<StageMeta['iconName'], LucideIcon> = {
  Flame,
  Cog,
  Compass,
  Cpu,
};

export const HomePage: React.FC<HomePageProps> = ({
  navigate,
  completedLessons,
}) => {
  const firstUnfinished =
    LESSONS.find((l) => !completedLessons.includes(l.slug)) ?? LESSONS[0];

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-14">
      {/* 2-Column Hero */}
      <section className="grid grid-cols-1 xl:grid-cols-[1fr_1.15fr] gap-8 xl:gap-10 items-center">
        <div className="space-y-6">
          <div className="space-y-3.5">
            <h1 className="text-[32px] sm:text-[40px] leading-[1.25] font-bold tracking-tight text-foreground">
              动手拨一拨，汽车构造就看懂了
            </h1>
            <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-muted-foreground max-w-lg">
              每个机械与电控原理都配了一个能拖、能调、会动的实验台。从四冲程、L4/V6/转子与五大变速箱，到底盘悬架和车载 CAN 总线，{LESSONS.length} 节课一步一步来。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/learn/${firstUnfinished.slug}`)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-5 py-2.5 text-[14px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              <span>
                {completedLessons.length > 0 && completedLessons.length < LESSONS.length
                  ? `继续学习：${firstUnfinished.shortTitle}`
                  : '开始第一课'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/tools')}
              className="inline-flex items-center gap-2 rounded-lg border bg-card text-foreground px-4 py-2.5 text-[14px] font-medium hover:bg-muted transition-colors cursor-pointer"
            >
              <Wrench className="w-4 h-4 text-muted-foreground" />
              <span>工程计算器</span>
            </button>
          </div>

          {/* 3-Column Stat Strip */}
          <div className="grid grid-cols-3 gap-4 pt-2 max-w-sm border-t">
            <div>
              <div className="tabular text-[26px] font-bold text-foreground leading-tight">{STAGES.length}</div>
              <div className="text-[12.5px] text-muted-foreground mt-0.5">个阶段</div>
            </div>
            <div>
              <div className="tabular text-[26px] font-bold text-foreground leading-tight">{LESSONS.length}</div>
              <div className="text-[12.5px] text-muted-foreground mt-0.5">节互动课</div>
            </div>
            <div>
              <div className="tabular text-[26px] font-bold text-foreground leading-tight">{LESSONS.length}</div>
              <div className="text-[12.5px] text-muted-foreground mt-0.5">个实时实验台</div>
            </div>
          </div>
        </div>

        {/* Embedded Interactive Hero Lab */}
        <div>
          <FourStrokeEngineLab compact />
        </div>
      </section>

      {/* 4 Stages · 3-Column Lesson Card Grid */}
      <section className="space-y-10">
        {STAGES.map((stage) => {
          const StageIcon = STAGE_ICONS[stage.iconName];
          const stageLessons = LESSONS.filter((l) => l.stageId === stage.id);

          return (
            <div key={stage.id} className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-[18px] sm:text-[20px] font-bold text-foreground flex items-center gap-2">
                  <StageIcon className="w-5 h-5 text-muted-foreground" strokeWidth={1.75} />
                  <span>
                    {stage.numberLabel} · {stage.title}
                  </span>
                </h2>
                <p className="text-[14px] text-muted-foreground">{stage.goal}</p>
              </div>

              <div
                className={`grid grid-cols-1 gap-4 ${
                  stageLessons.length === 4 ? 'md:grid-cols-2' : 'md:grid-cols-3'
                }`}
              >
                {stageLessons.map((lesson) => {
                  const done = completedLessons.includes(lesson.slug);
                  return (
                    <button
                      key={lesson.slug}
                      type="button"
                      onClick={() => navigate(`/learn/${lesson.slug}`)}
                      className="group text-left rounded-xl border bg-card p-4 hover:border-foreground/35 transition-colors flex flex-col justify-between cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="tabular text-[12px] text-faint-foreground">
                            第 {lesson.globalIndex} 课 · {lesson.durationMin} 分钟
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                              style={{
                                color:
                                  lesson.difficulty === '入门'
                                    ? 'var(--cat-green)'
                                    : 'var(--cat-amber)',
                                backgroundColor:
                                  lesson.difficulty === '入门'
                                    ? 'color-mix(in oklab, var(--cat-green) 11%, transparent)'
                                    : 'color-mix(in oklab, var(--cat-amber) 11%, transparent)',
                              }}
                            >
                              {lesson.difficulty}
                            </span>
                            {done && (
                              <span
                                className="w-4 h-4 rounded-full flex items-center justify-center text-white"
                                style={{ backgroundColor: 'var(--cat-green)' }}
                                title="已完成"
                              >
                                <Check className="w-2.5 h-2.5" strokeWidth={3} />
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-[15.5px] font-semibold text-foreground group-hover:underline underline-offset-4">
                          {lesson.shortTitle}
                        </div>

                        <p className="text-[13px] leading-5 text-muted-foreground line-clamp-2">
                          {lesson.summary}
                        </p>
                      </div>

                      <ul className="mt-3.5 pt-3 border-t space-y-1 text-[12px] text-faint-foreground">
                        {lesson.keyPoints.map((kp) => (
                          <li key={kp} className="flex items-center gap-1.5 truncate">
                            <span className="w-1 h-1 rounded-full bg-muted-foreground shrink-0" />
                            <span className="truncate">{kp}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Reference Footer Grid (随手查) */}
      <section className="space-y-4 pt-4 border-t">
        <div className="space-y-1">
          <h2 className="text-[18px] font-bold text-foreground">随手查</h2>
          <p className="text-[14px] text-muted-foreground">
            除了循序渐进的课程，也可以随时打开计算器、拆解部件速查卡或核心工程术语表。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => navigate('/tools')}
            className="text-left rounded-xl border bg-card p-4 hover:border-foreground/35 transition-colors cursor-pointer space-y-1.5"
          >
            <div className="flex items-center gap-2 font-semibold text-[15px] text-foreground">
              <Wrench className="w-4 h-4 text-muted-foreground" strokeWidth={1.75} />
              <span>汽车工程工具箱</span>
            </div>
            <p className="text-[13px] text-muted-foreground leading-5">
              挡位车速计算、扭矩与马力换算、制动距离标尺、油电能耗对比。
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/parts')}
            className="text-left rounded-xl border bg-card p-4 hover:border-foreground/35 transition-colors cursor-pointer space-y-1.5"
          >
            <div className="flex items-center gap-2 font-semibold text-[15px] text-foreground">
              <Layers className="w-4 h-4 text-muted-foreground" strokeWidth={1.75} />
              <span>核心结构速查</span>
            </div>
            <p className="text-[13px] text-muted-foreground leading-5">
              {PARTS.length} 个关键汽车部件简图、中英文对照、作用原理与典型工作规格。
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/glossary')}
            className="text-left rounded-xl border bg-card p-4 hover:border-foreground/35 transition-colors cursor-pointer space-y-1.5"
          >
            <div className="flex items-center gap-2 font-semibold text-[15px] text-foreground">
              <BookOpen className="w-4 h-4 text-muted-foreground" strokeWidth={1.75} />
              <span>汽车术语表</span>
            </div>
            <p className="text-[13px] text-muted-foreground leading-5">
              从上止点、阿克曼几何到阻尼比、CAN 非破坏性仲裁，一键查清。
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
