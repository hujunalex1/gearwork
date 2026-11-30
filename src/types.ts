export type Difficulty = '入门' | '进阶';

export type StageId = 'powertrain' | 'transmission' | 'chassis' | 'body-elec';

export type LabId =
  | 'engine-four-stroke'
  | 'turbocharger'
  | 'ev-powertrain'
  | 'engine-architectures'
  | 'clutch-flywheel'
  | 'gearbox-ratios'
  | 'differential'
  | 'transmission-types'
  | 'steering-ackermann'
  | 'suspension-damper'
  | 'braking-abs'
  | 'chassis-structures'
  | 'drivetrain-layout'
  | 'body-crash-safety'
  | 'can-bus-ecu';

export interface QuizData {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CalloutData {
  variant: 'intuition' | 'warning' | 'engineering' | 'myth';
  title: string;
  body: string;
}

export interface TableData {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface FormulaData {
  latexLike: string;
  numerator?: string;
  denominator?: string;
  lhs: string;
  rhsNote?: string;
  legend: { symbol: string; meaning: string; colorVar?: string }[];
}

export type ContentBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'table'; data: TableData }
  | { type: 'lab'; labId: LabId }
  | { type: 'callout'; data: CalloutData }
  | { type: 'formula'; data: FormulaData }
  | { type: 'quiz'; data: QuizData };

export interface ExplainerCue {
  time: number; // seconds
  title: string;
  text: string;
}

export interface LessonData {
  slug: LabId;
  stageId: StageId;
  orderInStage: number;
  globalIndex: number;
  title: string;
  shortTitle: string;
  difficulty: Difficulty;
  durationMin: number;
  summary: string;
  keyPoints: string[];
  explainerDuration: number;
  explainerCues: ExplainerCue[];
  blocks: ContentBlock[];
  takeaways: string[];
}

export interface StageMeta {
  id: StageId;
  numberLabel: string;
  title: string;
  goal: string;
  iconName: 'Flame' | 'Cog' | 'Compass' | 'Cpu';
}

export interface PartEntry {
  id: string;
  name: string;
  enName: string;
  category: '动力' | '传动' | '底盘' | '车身电子';
  role: string;
  typicalSpec: string;
  lessonSlug: LabId;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  enTerm: string;
  category: '动力' | '传动' | '底盘' | '车身电子';
  definition: string;
  formulaOrRange: string;
  lessonSlug: LabId;
}
