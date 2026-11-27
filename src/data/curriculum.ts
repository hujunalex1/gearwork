import type { LessonData, StageMeta } from '../types';
import { LESSONS_STAGE_1_2 } from './curriculumStage1_2';
import { LESSONS_STAGE_3_4 } from './curriculumStage3_4';

export const STAGES: StageMeta[] = [
  {
    id: 'powertrain',
    numberLabel: '第一阶段',
    title: '动力心脏',
    goal: '从四冲程活塞爆炸到高压电池驱动电机，看懂汽车最初的旋转能量从何而来。',
    iconName: 'Flame',
  },
  {
    id: 'transmission',
    numberLabel: '第二阶段',
    title: '传动系统',
    goal: '离合器如何衔接转速差、齿轮箱怎么调速增扭，以及差速器如何让左右轮各走各的圆弧。',
    iconName: 'Cog',
  },
  {
    id: 'chassis',
    numberLabel: '第三阶段',
    title: '底盘操控',
    goal: '决定车子好不好开、停不停得住的核心几何与物理：转向、弹簧阻尼和 ABS 防抱死。',
    iconName: 'Compass',
  },
  {
    id: 'body-elec',
    numberLabel: '第四阶段',
    title: '车身与电子架构',
    goal: '整车驱动布局的载荷博弈、碰撞吸能保护安全笼，以及全车电脑协同通信的 CAN 总线。',
    iconName: 'Cpu',
  },
];

export const LESSONS: LessonData[] = [...LESSONS_STAGE_1_2, ...LESSONS_STAGE_3_4];

export function getLessonBySlug(slug: string): LessonData | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
