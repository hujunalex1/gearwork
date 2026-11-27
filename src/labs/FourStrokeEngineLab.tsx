import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

interface FourStrokeEngineLabProps {
  compact?: boolean;
}

const STROKE_INFO = [
  {
    name: '1 · 吸气',
    fullName: '吸气冲程',
    range: '0°–180°',
    color: 'var(--cat-blue)',
    action: '活塞下移吸进空气和油雾',
    desc: '进气门打开，活塞往下抽（像针筒吸水），把新鲜空气和雾化汽油吸进气缸。',
  },
  {
    name: '2 · 压缩',
    fullName: '压缩冲程',
    range: '180°–360°',
    color: 'var(--cat-amber)',
    action: '两门紧闭，把气体挤到 1/10 大小',
    desc: '进排气门全部关闭，活塞上冲把混合气狠狠压紧、压热，为爆炸蓄满劲。',
  },
  {
    name: '3 · 点火做功',
    fullName: '做功冲程',
    range: '360°–540°',
    color: 'var(--cat-orange)',
    action: '爆燃猛推活塞向下，驱动车轮！',
    desc: '火花塞一点火，高温燃气剧烈膨胀，像拳头一样把活塞狠狠往下推，推动曲轴旋转。',
  },
  {
    name: '4 · 排气',
    fullName: '排气冲程',
    range: '540°–720°',
    color: 'var(--cat-gray)',
    action: '活塞上推，把废气赶出排气管',
    desc: '排气门顶开，活塞借助惯性再次上行，把烧完的废气推出气缸，准备下一轮循环。',
  },
];

export const FourStrokeEngineLab: React.FC<FourStrokeEngineLabProps> = ({
  compact = false,
}) => {
  const [rpm, setRpm] = useState(1200);
  const [throttle, setThrottle] = useState(65);
  const [mode, setMode] = useState<'auto' | 'step'>('auto');
  const [angleDeg, setAngleDeg] = useState(385);
  const angleRef = useRef(angleDeg);
  angleRef.current = angleDeg;

  useRafLoop(
    (dt) => {
      const visualDegPerSec = (rpm / 600) * 135;
      const next = (angleRef.current + visualDegPerSec * dt) % 720;
      setAngleDeg(next);
    },
    mode === 'auto'
  );

  const cycleDeg = ((angleDeg % 720) + 720) % 720;
  const strokeIndex = Math.min(3, Math.floor(cycleDeg / 180));
  const stroke = STROKE_INFO[strokeIndex];

  // Exact slider-crank kinematics
  const rad = (cycleDeg * Math.PI) / 180;
  const cx = 130;
  const cy = 205;
  const r = 31;
  const l = 88;
  const pinX = cx + r * Math.sin(rad);
  const pinY = cy - r * Math.cos(rad);
  const wristY = cy - r * Math.cos(rad) - Math.sqrt(l * l - (r * Math.sin(rad)) ** 2);

  const intakeLift =
    cycleDeg <= 180 ? Math.sin((cycleDeg / 180) * Math.PI) ** 1.6 * 12 : 0;
  const exhaustLift =
    cycleDeg >= 540 ? Math.sin(((cycleDeg - 540) / 180) * Math.PI) ** 1.6 * 12 : 0;

  const sparkActive = cycleDeg >= 350 && cycleDeg <= 395;
  const isPowerStroke = strokeIndex === 2;
  const chamberHeight = Math.max(8, wristY - 52);

  // Gas particle positions inside cylinder (compresses visibly as piston rises!)
  const gasParticles = [0.18, 0.34, 0.5, 0.66, 0.82];

  // Pressure-Volume indicator loop
  const volNorm = (1 - Math.cos(rad)) / 2;
  const load = throttle / 100;
  let pressureBar = 1.0;
  if (strokeIndex === 0) {
    pressureBar = 0.65 + 0.3 * load;
  } else if (strokeIndex === 1) {
    const compRatio = 1 / (0.12 + 0.88 * volNorm);
    pressureBar = (0.75 + 0.25 * load) * Math.pow(compRatio, 1.25);
  } else if (strokeIndex === 2) {
    const expRatio = 1 / (0.12 + 0.88 * volNorm);
    const peakBoost = 1 + 2.4 * load;
    pressureBar = (0.75 + 0.25 * load) * Math.pow(expRatio, 1.25) * peakBoost * (1 - 0.35 * volNorm);
  } else {
    pressureBar = 1.15;
  }

  const pvPoints = React.useMemo(() => {
    const pts: string[] = [];
    const chartX0 = 268;
    const chartW = 148;
    const chartY0 = 204;
    const chartH = 132;
    const mapX = (v: number) => chartX0 + v * chartW;
    const mapY = (p: number) => chartY0 - Math.min(1, p / 52) * chartH;

    for (let d = 0; d <= 720; d += 12) {
      const a = (d * Math.PI) / 180;
      const v = (1 - Math.cos(a)) / 2;
      const st = Math.floor(d / 180) % 4;
      let p = 1;
      if (st === 0) p = 0.65 + 0.3 * load;
      else if (st === 1) p = (0.75 + 0.25 * load) * Math.pow(1 / (0.12 + 0.88 * v), 1.25);
      else if (st === 2)
        p =
          (0.75 + 0.25 * load) *
          Math.pow(1 / (0.12 + 0.88 * v), 1.25) *
          (1 + 2.4 * load) *
          (1 - 0.35 * v);
      else p = 1.15;
      pts.push(`${mapX(v).toFixed(1)},${mapY(p).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [load]);

  const curPtX = 268 + volNorm * 148;
  const curPtY = 204 - Math.min(1, pressureBar / 52) * 132;

  const estTorque = Math.round(45 + 165 * load * (1 - Math.abs(rpm - 3600) / 12000));
  const estPowerKw = ((estTorque * rpm) / 9549).toFixed(1);
  const ignitionHz = ((rpm / 60) * 0.5).toFixed(1);
  const portFlowOffset = -(cycleDeg * 0.5);

  const handleReset = () => {
    setRpm(1200);
    setThrottle(65);
    setMode('auto');
    setAngleDeg(385);
  };

  return (
    <LabShell
      title="四冲程发动机实时剖面实验台"
      instruction={
        compact
          ? undefined
          : '拖动「油门」看气缸推力如何鼓大，或切到「手动摇动曲轴」一格一格看清：吸气、压缩、爆燃下推、排气四个动作。'
      }
      compact={compact}
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 440 268" className="w-full h-auto block">
          {/* Intake & Exhaust Port Labels */}
          <text x="58" y="23" textAnchor="middle" fill="var(--cat-blue)" fontSize="9.5" fontWeight="600">
            进气口
          </text>
          <text x="200" y="23" textAnchor="middle" fill="var(--cat-orange)" fontSize="9.5" fontWeight="600">
            排气口
          </text>
          <text x="130" y="12" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9">
            火花塞
          </text>

          {/* Intake manifold pipe with animated air stream during intake */}
          <path d="M 32 36 H 96 V 42" fill="none" stroke="var(--cat-blue)" strokeWidth="8" strokeLinecap="round" opacity="0.18" />
          {strokeIndex === 0 && (
            <path
              d="M 34 36 H 96 V 54"
              fill="none"
              stroke="var(--cat-blue)"
              strokeWidth="3"
              strokeDasharray="5 6"
              strokeDashoffset={portFlowOffset}
              strokeLinecap="round"
            />
          )}

          {/* Exhaust manifold pipe with animated smoke stream during exhaust */}
          <path d="M 164 42 V 36 H 224" fill="none" stroke="var(--cat-orange)" strokeWidth="8" strokeLinecap="round" opacity="0.18" />
          {strokeIndex === 3 && (
            <path
              d="M 164 54 V 36 H 222"
              fill="none"
              stroke="var(--cat-gray)"
              strokeWidth="3"
              strokeDasharray="5 6"
              strokeDashoffset={portFlowOffset}
              strokeLinecap="round"
            />
          )}

          {/* Cylinder wall */}
          <rect
            x="76"
            y="38"
            width="108"
            height="136"
            rx="4"
            fill="var(--card)"
            stroke="var(--foreground)"
            strokeWidth="2.2"
          />

          {/* Chamber gas fill */}
          <rect
            x="79"
            y="41"
            width="102"
            height={chamberHeight}
            fill={stroke.color}
            opacity={isPowerStroke ? 0.28 + 0.32 * load : 0.18}
          />

          {/* Visible air-fuel molecules squeezing together during compression & expanding during power */}
          {gasParticles.map((fx, idx) => (
            <g key={idx}>
              <circle
                cx={84 + fx * 92}
                cy={44 + ((idx % 2 === 0 ? 0.34 : 0.68) * Math.max(6, chamberHeight - 6))}
                r={isPowerStroke ? 2.6 : 2.1}
                fill={stroke.color}
                opacity={strokeIndex === 1 ? 0.85 : 0.65}
              />
            </g>
          ))}

          {/* Big unmistakable DOWNWARD PUSH ARROW during Power Stroke */}
          {isPowerStroke && chamberHeight > 22 && (
            <g opacity="0.92">
              <line
                x1="130"
                y1={46}
                x2="130"
                y2={wristY - 20}
                stroke="var(--cat-orange)"
                strokeWidth={3.5 + load * 2}
                strokeLinecap="round"
              />
              <polygon
                points={`122,${wristY - 24} 138,${wristY - 24} 130,${wristY - 14}`}
                fill="var(--cat-orange)"
              />
            </g>
          )}

          {/* Intake valve */}
          <line x1="100" y1={22 + intakeLift} x2="100" y2={42 + intakeLift} stroke="var(--cat-blue)" strokeWidth="3.2" />
          <line x1="90" y1={42 + intakeLift} x2="110" y2={42 + intakeLift} stroke="var(--cat-blue)" strokeWidth="3.5" strokeLinecap="round" />

          {/* Exhaust valve */}
          <line x1="160" y1={22 + exhaustLift} x2="160" y2={42 + exhaustLift} stroke="var(--cat-orange)" strokeWidth="3.2" />
          <line x1="150" y1={42 + exhaustLift} x2="170" y2={42 + exhaustLift} stroke="var(--cat-orange)" strokeWidth="3.5" strokeLinecap="round" />

          {/* Spark plug + Ignition burst */}
          <rect x="126" y="17" width="8" height="23" rx="2" fill="var(--foreground)" />
          {sparkActive && (
            <g>
              <circle cx="130" cy="46" r={11 + 5 * load} fill="var(--cat-orange)" opacity="0.65" />
              <path d="M 123 44 L 130 54 L 137 44 L 130 39 Z" fill="var(--cat-amber)" />
            </g>
          )}

          {/* Piston */}
          <rect
            x="81"
            y={wristY - 11}
            width="98"
            height="28"
            rx="3"
            fill="var(--muted)"
            stroke="var(--foreground)"
            strokeWidth="1.8"
          />
          <line x1="81" y1={wristY - 5} x2="179" y2={wristY - 5} stroke="var(--faint-foreground)" strokeWidth="1.2" />

          {/* Crankcase & rotation direction arrow */}
          <circle cx={cx} cy={cy} r={r + 10} fill="var(--card)" stroke="var(--border)" strokeWidth="1.8" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth="1.2" strokeDasharray="4 4" />
          <path d="M 164 190 A 38 38 0 0 1 164 218" fill="none" stroke="var(--cat-orange)" strokeWidth="1.6" />
          <polygon points="160,215 168,215 163,222" fill="var(--cat-orange)" />

          {/* Connecting rod & Crank throw */}
          <line x1={cx} y1={wristY + 3} x2={pinX} y2={pinY} stroke="var(--foreground)" strokeWidth="5.5" strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={pinX} y2={pinY} stroke="var(--cat-orange)" strokeWidth="5" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5.5" fill="var(--foreground)" />
          <circle cx={pinX} cy={pinY} r="4.5" fill="var(--cat-orange)" />
          <circle cx={cx} cy={wristY + 3} r="3.8" fill="var(--cat-blue)" />

          {/* Stroke status pill on bottom-left */}
          <g transform="translate(14, 226)">
            <rect x="0" y="0" width="218" height="32" rx="7" fill="var(--card)" stroke={stroke.color} strokeWidth="1.5" />
            <circle cx="13" cy="16" r="4.5" fill={stroke.color} />
            <text x="24" y="14" fill="var(--foreground)" fontSize="11" fontWeight="700">
              {stroke.name}
            </text>
            <text x="24" y="27" fill="var(--muted-foreground)" fontSize="9.5">
              {stroke.action}
            </text>
            <text x="208" y="14" textAnchor="end" fill="var(--faint-foreground)" fontSize="10" className="tabular">
              {Math.round(cycleDeg)}°
            </text>
          </g>

          {/* Right: First-Principles Pressure vs Piston Space Chart */}
          <g>
            <rect x="244" y="20" width="184" height="238" rx="8" fill="var(--card)" stroke="var(--border)" />
            <text x="258" y="39" fill="var(--foreground)" fontSize="12" fontWeight="600">
              缸内爆发推力曲线 (P-V)
            </text>
            <text x="258" y="53" fill="var(--muted-foreground)" fontSize="10">
              橙色面积越大 = 这一脚推力越猛
            </text>

            {/* Axes */}
            <line x1="268" y1="68" x2="268" y2="204" stroke="var(--faint-foreground)" strokeWidth="1.2" />
            <line x1="268" y1="204" x2="416" y2="204" stroke="var(--faint-foreground)" strokeWidth="1.2" />
            <text x="263" y="75" textAnchor="end" fill="var(--faint-foreground)" fontSize="9.5">压力</text>
            <text x="268" y="218" fill="var(--faint-foreground)" fontSize="9.5">最挤(上)</text>
            <text x="416" y="218" textAnchor="end" fill="var(--faint-foreground)" fontSize="9.5">最宽(下)</text>

            <polygon
              points={pvPoints}
              fill="var(--cat-orange)"
              fillOpacity="0.16"
              stroke="var(--cat-orange)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx={curPtX} cy={curPtY} r="4.8" fill={stroke.color} stroke="var(--card)" strokeWidth="1.5" />
            <text x="258" y="242" fill="var(--foreground)" fontSize="10.5" className="tabular">
              此刻缸内压力：{pressureBar.toFixed(1)} 倍大气压
            </text>
          </g>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <LabSlider
              label="发动机转速（曲轴每分钟转几圈）"
              value={rpm}
              min={600}
              max={6000}
              step={100}
              unit="RPM"
              dotColor="var(--cat-blue)"
              onChange={setRpm}
            />
            <LabSlider
              label="油门深浅（每次吸进多少油气）"
              value={throttle}
              min={10}
              max={100}
              step={5}
              unit="%"
              dotColor="var(--cat-orange)"
              onChange={setThrottle}
            />
          </div>

          {!compact && (
            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <LabSegmentedControl
                label="观察方式"
                value={mode}
                onChange={(v) => setMode(v)}
                options={[
                  { value: 'auto', label: '自动连续运转' },
                  { value: 'step', label: '手摇曲轴一步步看' },
                ]}
              />
              {mode === 'step' && (
                <div className="flex-1 min-w-[200px]">
                  <LabSlider
                    label="手摇曲轴角度（720° = 2圈 = 1个完整循环）"
                    value={Math.round(cycleDeg)}
                    min={0}
                    max={719}
                    step={5}
                    unit="°"
                    onChange={(v) => setAngleDeg(v)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      }
      metrics={
        compact
          ? [
              { label: '正在发生', value: stroke.name, dotColor: stroke.color },
              { label: '每秒爆燃次数', value: ignitionHz, unit: '次/秒' },
              { label: '当前输出功率', value: estPowerKw, unit: 'kW', dotColor: 'var(--cat-orange)' },
            ]
          : [
              { label: '正在发生', value: stroke.fullName, sub: stroke.range, dotColor: stroke.color },
              { label: '单缸每秒点火', value: ignitionHz, unit: '次/秒', sub: '转 2 圈才爆 1 次' },
              { label: '曲轴拧劲(扭矩)', value: `${estTorque}`, unit: 'N·m', dotColor: 'var(--cat-blue)' },
              { label: '输出功率', value: estPowerKw, unit: 'kW', dotColor: 'var(--cat-orange)' },
            ]
      }
      summary={
        <span>
          <strong className="text-foreground">{stroke.fullName}：</strong>
          {stroke.desc} 踩下 {throttle}% 油门时，右侧橙色面积对应输出功率约{' '}
          <strong className="text-foreground tabular">{estPowerKw} kW</strong>。
        </span>
      }
    />
  );
};
