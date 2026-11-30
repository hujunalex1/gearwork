import React, { useState } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';

type SuspType = 'torsion' | 'macpherson' | 'double-wishbone' | 'multilink' | 'air';
type FrameType = 'unibody' | 'body-on-frame';

interface SuspMeta {
  name: string;
  independent: boolean;
  camberDriftDeg: number; // positive = tire tilts unfavorably under bump
  crossTalkFactor: number; // how much left bump disturbs right wheel
  spaceCompact: string;
  cost: string;
  typicalUse: string;
  summary: string;
}

const SUSP_META: Record<SuspType, SuspMeta> = {
  torsion: {
    name: '扭力梁（半独立/非独立）',
    independent: false,
    camberDriftDeg: 4.5,
    crossTalkFactor: 0.52,
    spaceCompact: '极省空间（后备箱宽大）',
    cost: '成本最低',
    typicalUse: '入门家用车后悬架',
    summary:
      '左右车轮被一根可有限扭转的横梁连在一起：一侧压到坑洼或井盖时，震动和倾角会顺着横梁牵扯到另一侧车轮，但结构简单耐用、不占后排和后备箱空间。',
  },
  macpherson: {
    name: '麦弗逊独立悬架',
    independent: true,
    camberDriftDeg: 3.2,
    crossTalkFactor: 0,
    spaceCompact: '非常紧凑（横置引擎绝配）',
    cost: '性价比最高',
    typicalUse: '80%+ 家用车前悬架',
    summary:
      '减振器滑柱直接充当上支点与转向主销，下方仅用一根 L 形下摆臂定位。省空间、轻量化、成本低；缺点是缺少上叉臂约束，剧烈过弯或大行程跳动时轮胎外倾角变化较大。',
  },
  'double-wishbone': {
    name: '双叉臂独立悬架',
    independent: true,
    camberDriftDeg: -0.6,
    crossTalkFactor: 0,
    spaceCompact: '占用横向机舱空间大',
    cost: '成本较高',
    typicalUse: '运动轿车、跑车、高端 SUV 前悬',
    summary:
      '上下两根不等长 A 形叉臂（上短下长）组成四连杆机构：车轮上跳或车身过弯侧倾时，能主动把轮胎压出微小负外倾，让胎面死死贴紧地面，侧向支撑极强。',
  },
  multilink: {
    name: '多连杆独立悬架（四/五连杆）',
    independent: true,
    camberDriftDeg: -0.4,
    crossTalkFactor: 0,
    spaceCompact: '结构复杂、占空间较多',
    cost: '高（调校与零件多）',
    typicalUse: '中高端轿车/SUV 后悬（部分前五连杆）',
    summary:
      '把双叉臂拆解成 4–5 根各自负责不同方向力的独立连杆，工程师可以分别精细调校纵向滤振、横向支撑和过弯后轮随动前束，兼顾高级舒适性与操控极限。',
  },
  air: {
    name: '空气悬架 + CDC 阻尼',
    independent: true,
    camberDriftDeg: -0.5,
    crossTalkFactor: 0,
    spaceCompact: '需气泵/储气罐与管路',
    cost: '最高（维修成本高）',
    typicalUse: '豪华旗舰轿车、高端新能源 SUV',
    summary:
      '用可充放气的橡胶空气弹簧替代螺旋钢簧，配合电控连续可变阻尼减振器（CDC）：高速自动降低车身稳省电，烂路一键升高离地间隙，满载也能保持车身水平。',
  },
};

export const ChassisStructuresLab: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [susp, setSusp] = useState<SuspType>('double-wishbone');
  const [frame, setFrame] = useState<FrameType>('unibody');
  const [leftBump, setLeftBump] = useState(26); // 0..40 mm visual lift on left wheel
  const [airHeight, setAirHeight] = useState(0); // -12..+14 visual ride height for air susp

  const meta = SUSP_META[susp];
  const liftNorm = leftBump / 40; // 0..1

  const effectiveAirOffset = susp === 'air' ? airHeight : 0;
  const bodyBaseY = 82 - effectiveAirOffset * 0.7;

  // Left wheel lifts by bump; right wheel moves only if torsion beam has cross-talk
  const leftWheelY = 148 - leftBump * 0.85;
  const rightWheelY = 148 - leftBump * 0.85 * meta.crossTalkFactor;

  // Wheel camber tilt angle (deg): positive tilts top outward/awkwardly, negative leans cleanly into turn
  const leftCamberDeg = meta.camberDriftDeg * liftNorm * 2.2;
  const rightCamberDeg = -meta.crossTalkFactor * liftNorm * 6.5;

  // Contact patch fullness (100% = full flat tire grip)
  const contactGripPct = Math.round(
    Math.max(66, 100 - Math.abs(leftCamberDeg) * 3.4 - (meta.crossTalkFactor > 0 ? liftNorm * 10 : 0))
  );

  // Body slight roll caused by one-sided bump
  const bodyRollDeg =
    frame === 'body-on-frame'
      ? liftNorm * (susp === 'torsion' ? 3.8 : 2.1)
      : liftNorm * (susp === 'torsion' ? 3.2 : susp === 'air' ? 0.7 : 1.5);

  const handleReset = () => {
    setSusp('double-wishbone');
    setFrame('unibody');
    setLeftBump(26);
    setAirHeight(0);
  };

  return (
    <LabShell
      title="底盘车架与五大悬架结构对比实验台"
      instruction="给左侧车轮施加单侧凸起冲击，切换不同悬架结构观察右侧车轮是否被牵连、轮胎接地倾角变化，以及承载式 vs 非承载式大梁差异。"
      onReset={handleReset}
      compact={compact}
      stage={
        <svg viewBox="0 0 460 226" className="w-full h-auto block" role="img" aria-label="底盘车架与悬架结构对比图">
          {/* Left Front-View Suspension Kinematics Stage */}
          <rect x="10" y="10" width="276" height="206" rx="8" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="22" y="28" fill="var(--foreground)" fontSize="11.5" fontWeight="700">
            车头正视剖面：{meta.name}
          </text>

          {/* Ground line with bump under left wheel */}
          <path
            d={`M 20 176 L 56 176 Q 76 ${176 - leftBump * 0.85} 96 176 L 276 176`}
            fill="none"
            stroke="var(--muted-foreground)"
            strokeWidth="2.5"
          />
          {leftBump > 4 && (
            <text x="76" y="194" textAnchor="middle" fill="var(--cat-orange)" fontSize="10" fontWeight="600">
              左侧单轮压障
            </text>
          )}
          <text x="220" y="194" textAnchor="middle" fill="var(--faint-foreground)" fontSize="10">
            {meta.crossTalkFactor > 0 && leftBump > 8 ? '右轮被横梁扯偏!' : '右轮独立平稳贴地'}
          </text>

          {/* Sprung Body + Subframe / Ladder Frame */}
          <g transform={`translate(148, ${bodyBaseY}) rotate(${bodyRollDeg.toFixed(1)})`}>
            {/* Upper Cabin Shell */}
            <path
              d="M -68 18 L -52 -16 L 52 -16 L 68 18 Z"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            <text x="0" y="5" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
              {frame === 'unibody' ? '承载式笼式车身' : '上车身（橡胶垫软连）'}
            </text>
            {/* Chassis Spine */}
            {frame === 'body-on-frame' ? (
              <g>
                <rect x="-72" y="22" width="144" height="12" rx="3" fill="var(--cat-amber)" opacity="0.88" stroke="var(--foreground)" strokeWidth="1.5" />
                <text x="0" y="31" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">
                  非承载式粗壮梯形钢大梁
                </text>
              </g>
            ) : (
              <rect x="-70" y="18" width="140" height="7" rx="2" fill="var(--cat-blue)" opacity="0.55" />
            )}
          </g>

          {/* Suspension Links between body (x=102..194) and wheels (x=76, x=220) */}
          {susp === 'torsion' && (
            <g>
              {/* Rigid-ish torsion crossbeam linking left & right wheels directly */}
              <line x1="76" y1={leftWheelY} x2="220" y2={rightWheelY} stroke="var(--cat-red)" strokeWidth="5.5" strokeLinecap="round" />
              {/* Coil springs */}
              <line x1="90" y1={bodyBaseY + 24} x2="86" y2={leftWheelY - 10} stroke="var(--cat-blue)" strokeWidth="3" strokeDasharray="4 3" />
              <line x1="206" y1={bodyBaseY + 24} x2="210" y2={rightWheelY - 10} stroke="var(--cat-blue)" strokeWidth="3" strokeDasharray="4 3" />
              <text x="148" y={(leftWheelY + rightWheelY) / 2 - 8} textAnchor="middle" fill="var(--cat-red)" fontSize="10" fontWeight="700">
                横向扭力梁（左右互联）
              </text>
            </g>
          )}

          {susp === 'macpherson' && (
            <g>
              {/* Tall Strut (Spring + Damper acting as upper pivot) */}
              <line x1="100" y1={bodyBaseY + 6} x2="82" y2={leftWheelY - 8} stroke="var(--cat-orange)" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="196" y1={bodyBaseY + 6} x2="214" y2={rightWheelY - 8} stroke="var(--cat-orange)" strokeWidth="4.5" strokeLinecap="round" />
              {/* Single Lower Control Arm */}
              <line x1="112" y1={bodyBaseY + 34} x2="80" y2={leftWheelY + 12} stroke="var(--cat-blue)" strokeWidth="4" strokeLinecap="round" />
              <line x1="184" y1={bodyBaseY + 34} x2="216" y2={rightWheelY + 12} stroke="var(--cat-blue)" strokeWidth="4" strokeLinecap="round" />
              <text x="148" y="164" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5">
                单下摆臂 + 倾斜减振支柱
              </text>
            </g>
          )}

          {susp === 'double-wishbone' && (
            <g>
              {/* Upper Short Wishbone */}
              <line x1="114" y1={bodyBaseY + 16} x2="82" y2={leftWheelY - 14} stroke="var(--cat-teal)" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="182" y1={bodyBaseY + 16} x2="214" y2={rightWheelY - 14} stroke="var(--cat-teal)" strokeWidth="3.5" strokeLinecap="round" />
              {/* Lower Long Wishbone */}
              <line x1="106" y1={bodyBaseY + 36} x2="80" y2={leftWheelY + 14} stroke="var(--cat-blue)" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="190" y1={bodyBaseY + 36} x2="216" y2={rightWheelY + 14} stroke="var(--cat-blue)" strokeWidth="4.5" strokeLinecap="round" />
              {/* Coilover */}
              <line x1="106" y1={bodyBaseY + 14} x2="94" y2={leftWheelY + 4} stroke="var(--cat-orange)" strokeWidth="2.5" strokeDasharray="3 2" />
              <line x1="190" y1={bodyBaseY + 14} x2="202" y2={rightWheelY + 4} stroke="var(--cat-orange)" strokeWidth="2.5" strokeDasharray="3 2" />
              <text x="148" y="164" textAnchor="middle" fill="var(--cat-teal)" fontSize="9.5" fontWeight="600">
                上短下长双 A 臂 · 精准锁住轮胎贴地角
              </text>
            </g>
          )}

          {susp === 'multilink' && (
            <g>
              {/* Multiple articulated rods on each side */}
              <line x1="116" y1={bodyBaseY + 14} x2="82" y2={leftWheelY - 14} stroke="var(--cat-purple)" strokeWidth="2.6" />
              <line x1="110" y1={bodyBaseY + 26} x2="82" y2={leftWheelY} stroke="var(--cat-teal)" strokeWidth="2.6" />
              <line x1="106" y1={bodyBaseY + 38} x2="80" y2={leftWheelY + 14} stroke="var(--cat-blue)" strokeWidth="3.5" />

              <line x1="180" y1={bodyBaseY + 14} x2="214" y2={rightWheelY - 14} stroke="var(--cat-purple)" strokeWidth="2.6" />
              <line x1="186" y1={bodyBaseY + 26} x2="214" y2={rightWheelY} stroke="var(--cat-teal)" strokeWidth="2.6" />
              <line x1="190" y1={bodyBaseY + 38} x2="216" y2={rightWheelY + 14} stroke="var(--cat-blue)" strokeWidth="3.5" />

              <text x="148" y="164" textAnchor="middle" fill="var(--cat-purple)" fontSize="9.5" fontWeight="600">
                多根空间连杆解耦各方向受力
              </text>
            </g>
          )}

          {susp === 'air' && (
            <g>
              {/* Air bellows */}
              <rect x="86" y={bodyBaseY + 16} width="18" height={Math.max(18, leftWheelY - bodyBaseY - 18)} rx="7" fill="color-mix(in oklab, var(--cat-teal) 28%, var(--card))" stroke="var(--cat-teal)" strokeWidth="2.2" />
              <rect x="192" y={bodyBaseY + 16} width="18" height={Math.max(18, rightWheelY - bodyBaseY - 18)} rx="7" fill="color-mix(in oklab, var(--cat-teal) 28%, var(--card))" stroke="var(--cat-teal)" strokeWidth="2.2" />
              {/* Lower wishbone */}
              <line x1="108" y1={bodyBaseY + 36} x2="80" y2={leftWheelY + 12} stroke="var(--cat-blue)" strokeWidth="4" strokeLinecap="round" />
              <line x1="188" y1={bodyBaseY + 36} x2="216" y2={rightWheelY + 12} stroke="var(--cat-blue)" strokeWidth="4" strokeLinecap="round" />
              <text x="148" y="164" textAnchor="middle" fill="var(--cat-teal)" fontSize="9.5" fontWeight="600">
                空气气囊可调高低 + CDC 电控阻尼
              </text>
            </g>
          )}

          {/* Left Tire */}
          <g transform={`translate(76, ${leftWheelY}) rotate(${leftCamberDeg.toFixed(1)})`}>
            <rect x="-12" y="-26" width="24" height="52" rx="6" fill="var(--foreground)" opacity="0.88" />
            <rect x="-5" y="-14" width="10" height="28" rx="2" fill="var(--muted)" />
          </g>

          {/* Right Tire */}
          <g transform={`translate(220, ${rightWheelY}) rotate(${rightCamberDeg.toFixed(1)})`}>
            <rect x="-12" y="-26" width="24" height="52" rx="6" fill="var(--foreground)" opacity="0.88" />
            <rect x="-5" y="-14" width="10" height="28" rx="2" fill="var(--muted)" />
          </g>

          {/* Right Panel: Telemetry & Frame Compare */}
          <rect x="296" y="10" width="154" height="206" rx="8" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="306" y="29" fill="var(--foreground)" fontSize="11.5" fontWeight="700">
            实时接地与车架指标
          </text>

          {/* Grip bar */}
          <text x="306" y="50" fill="var(--muted-foreground)" fontSize="10">左轮胎面接地效率</text>
          <rect x="306" y="56" width="132" height="10" rx="5" fill="var(--muted)" />
          <rect
            x="306"
            y="56"
            width={(132 * contactGripPct) / 100}
            height="10"
            rx="5"
            fill={contactGripPct >= 90 ? 'var(--cat-green)' : contactGripPct >= 80 ? 'var(--cat-amber)' : 'var(--cat-red)'}
          />
          <text x="438" y="50" textAnchor="end" fill="var(--foreground)" fontSize="10.5" fontWeight="700" className="tabular">
            {contactGripPct}%
          </text>

          {/* Camber readout */}
          <text x="306" y="86" fill="var(--muted-foreground)" fontSize="10">左轮跳动外倾变化</text>
          <text x="306" y="102" fill={Math.abs(leftCamberDeg) < 2 ? 'var(--cat-green)' : 'var(--cat-orange)'} fontSize="13" fontWeight="700" className="tabular">
            {leftCamberDeg >= 0 ? '+' : ''}
            {leftCamberDeg.toFixed(1)}°
          </text>

          {/* Body Frame Card */}
          <rect x="306" y="116" width="132" height="88" rx="6" fill="var(--sunken)" stroke="var(--border)" strokeWidth="1" />
          <text x="314" y="133" fill="var(--foreground)" fontSize="10.5" fontWeight="700">
            {frame === 'unibody' ? '承载式车身' : '非承载式大梁'}
          </text>
          <text x="314" y="150" fill="var(--muted-foreground)" fontSize="9.5">
            {frame === 'unibody' ? '• 整车壳体承重，质心低' : '• 独立粗壮钢大梁承重'}
          </text>
          <text x="314" y="166" fill="var(--muted-foreground)" fontSize="9.5">
            {frame === 'unibody' ? '• 更轻省油、公路操控好' : '• 极抗扭抗撞、适合重载'}
          </text>
          <text x="314" y="182" fill="var(--muted-foreground)" fontSize="9.5">
            {frame === 'unibody' ? '• 家用轿车/城市 SUV' : '• 硬派越野/皮卡/货车'}
          </text>
          <text x="314" y="197" fill="var(--cat-blue)" fontSize="9.5" fontWeight="600">
            {frame === 'unibody' ? '抗弯轻量化优' : '极限交叉轴不断梁'}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="悬架结构"
            value={susp}
            onChange={setSusp}
            options={[
              { value: 'torsion', label: '扭力梁' },
              { value: 'macpherson', label: '麦弗逊' },
              { value: 'double-wishbone', label: '双叉臂' },
              { value: 'multilink', label: '多连杆' },
              { value: 'air', label: '空气悬架' },
            ]}
          />
          <LabSegmentedControl
            label="车架类型"
            value={frame}
            onChange={setFrame}
            options={[
              { value: 'unibody', label: '承载式车身 (家用/跑车)' },
              { value: 'body-on-frame', label: '非承载式大梁 (硬派越野)' },
            ]}
          />
          <div className={`grid grid-cols-1 ${susp === 'air' ? 'sm:grid-cols-2' : ''} gap-3`}>
            <LabSlider
              label="左侧单轮压过凸起高度"
              value={leftBump}
              min={0}
              max={40}
              step={2}
              unit="mm"
              dotColor="var(--cat-orange)"
              onChange={setLeftBump}
            />
            {susp === 'air' && (
              <LabSlider
                label="空气悬架车身高度调节"
                value={airHeight}
                min={-12}
                max={14}
                step={2}
                formatValue={(v) => (v > 0 ? `+${v} mm (越野升高)` : v < 0 ? `${v} mm (高速降低)` : '0 mm (标准)')}
                dotColor="var(--cat-teal)"
                onChange={setAirHeight}
              />
            )}
          </div>
        </div>
      }
      metrics={[
        { label: '是否独立悬架', value: meta.independent ? '独立（左右互不干涉）' : '非独立（左右牵连）', dotColor: meta.independent ? 'var(--cat-green)' : 'var(--cat-red)' },
        { label: '空间占用', value: meta.spaceCompact, dotColor: 'var(--cat-blue)' },
        { label: '成本与复杂度', value: meta.cost, dotColor: 'var(--cat-amber)' },
        { label: '常见装车位置', value: meta.typicalUse, dotColor: 'var(--cat-purple)' },
      ]}
      summary={meta.summary}
    />
  );
};
