import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

type RoadType = 'bump' | 'washboard' | 'wave';

export const SuspensionDamperLab: React.FC = () => {
  const [roadType, setRoadType] = useState<RoadType>('bump');
  const [stiffness, setStiffness] = useState(32);
  const [damping, setDamping] = useState(5.2);

  const physRef = useRef({
    t: 0,
    x: 0,
    v: 0,
    prevY: 0,
    relSpeed: 0,
    wheelAngle: 0,
    bumpTriggerAt: 0.25,
    historyBody: new Array(90).fill(0) as number[],
    historyRoad: new Array(90).fill(0) as number[],
    sampleAccum: 0,
  });

  const [renderState, setRenderState] = useState({
    t: 0,
    bumpTriggerAt: 0.25,
    bodyDisp: 0,
    roadDisp: 0,
    relSpeed: 0,
    wheelAngle: 0,
    historyBody: new Array(90).fill(0) as number[],
    historyRoad: new Array(90).fill(0) as number[],
  });

  const roadHeightAt = (t: number, type: RoadType, bumpAt: number) => {
    if (type === 'bump') {
      const dt = t - bumpAt;
      if (dt >= 0 && dt <= 0.45) {
        return Math.sin((dt / 0.45) * Math.PI) * 24;
      }
      return 0;
    }
    if (type === 'washboard') {
      return Math.sin(t * 14) * 10;
    }
    return Math.sin(t * 4.2) * 16;
  };

  useRafLoop((dt) => {
    const p = physRef.current;
    const subSteps = 6;
    const subDt = dt / subSteps;
    const m = 1.0;

    for (let i = 0; i < subSteps; i++) {
      p.t += subDt;
      const y = roadHeightAt(p.t, roadType, p.bumpTriggerAt);
      const yDot = (y - p.prevY) / Math.max(1e-4, subDt);
      p.prevY = y;
      p.relSpeed = Math.abs(p.v - yDot);

      const accel = (-stiffness * (p.x - y) - damping * (p.v - yDot)) / m;
      p.v += accel * subDt;
      p.x += p.v * subDt;

      if (roadType === 'bump' && p.t - p.bumpTriggerAt > 3.2) {
        p.bumpTriggerAt = p.t + 0.12;
      }
    }

    p.wheelAngle = (p.wheelAngle + dt * 320) % 360;
    p.sampleAccum += dt;
    if (p.sampleAccum >= 0.03) {
      p.sampleAccum = 0;
      const yNow = roadHeightAt(p.t, roadType, p.bumpTriggerAt);
      p.historyBody = [...p.historyBody.slice(1), p.x];
      p.historyRoad = [...p.historyRoad.slice(1), yNow];
      setRenderState({
        t: p.t,
        bumpTriggerAt: p.bumpTriggerAt,
        bodyDisp: p.x,
        roadDisp: yNow,
        relSpeed: p.relSpeed,
        wheelAngle: p.wheelAngle,
        historyBody: p.historyBody,
        historyRoad: p.historyRoad,
      });
    }
  });

  const triggerBump = () => {
    physRef.current.bumpTriggerAt = physRef.current.t + 0.08;
  };

  const handleReset = () => {
    setRoadType('bump');
    setStiffness(32);
    setDamping(5.2);
    physRef.current = {
      t: 0,
      x: 0,
      v: 0,
      prevY: 0,
      relSpeed: 0,
      wheelAngle: 0,
      bumpTriggerAt: 0.2,
      historyBody: new Array(90).fill(0),
      historyRoad: new Array(90).fill(0),
      sampleAccum: 0,
    };
  };

  const zeta = damping / (2 * Math.sqrt(stiffness));
  const dampingRegime =
    zeta < 0.25 ? '拉不住(像坐船连弹)' : zeta > 0.85 ? '太硬(路面颠簸直传)' : '一次稳住(理想舒适)';

  const wheelY = 172 - renderState.roadDisp * 0.85;
  const bodyY = 58 - renderState.bodyDisp * 0.85;

  // Live scrolling road profile path right under the wheel (x: 22..172, wheel contact at x=102)
  const scrollingRoadPath = React.useMemo(() => {
    const pts: string[] = [];
    for (let px = 22; px <= 172; px += 4) {
      // Road moves right-to-left: points to the right of wheel (x > 102) are future time!
      const tSample = renderState.t + (px - 102) * 0.008;
      const h = roadHeightAt(tSample, roadType, renderState.bumpTriggerAt);
      const py = 194 - h * 0.85;
      pts.push(`${px === 22 ? 'M' : 'L'} ${px} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [renderState.t, renderState.bumpTriggerAt, roadType]);

  const springTop = bodyY + 20;
  const springBot = wheelY - 22;
  const springPath = React.useMemo(() => {
    const pts: string[] = [`M 82 ${springTop.toFixed(1)}`];
    const coils = 7;
    for (let i = 1; i <= coils; i++) {
      const y = springTop + ((springBot - springTop) * i) / (coils + 1);
      const x = i % 2 === 0 ? 70 : 94;
      pts.push(`L ${x} ${y.toFixed(1)}`);
    }
    pts.push(`L 82 ${springBot.toFixed(1)}`);
    return pts.join(' ');
  }, [springTop, springBot]);

  const damperHeatOpacity = Math.min(0.75, (renderState.relSpeed / 120) * (damping / 6));

  const toPolyline = (arr: number[]) =>
    arr
      .map((val, idx) => {
        const px = 205 + (idx / (arr.length - 1)) * 234;
        const py = 122 - Math.max(-50, Math.min(50, val * 1.45));
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');

  return (
    <LabShell
      title="弹簧与液压减振器「滤振分工」实验台"
      instruction="先把「减振器阻尼」拖到最左边（模拟减振器坏掉），看车轮压过减速带后车身如何像蹦蹦床一样晃个不停；再调回中间看阻尼油筒如何一巴掌摁住余振。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 228" className="w-full h-auto block">
          {/* Left: Strut + Scrolling real road bump */}
          <rect x="14" y="14" width="166" height="200" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="24" y="32" fill="var(--foreground)" fontSize="11" fontWeight="600">
            车轮碾过实时路面
          </text>

          {/* Sprung Body Mass */}
          <rect
            x="38"
            y={bodyY}
            width="116"
            height="22"
            rx="5"
            fill="var(--cat-purple)"
            fillOpacity="0.2"
            stroke="var(--cat-purple)"
            strokeWidth="2"
          />
          <text x="96" y={bodyY + 15} textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            车厢 (你坐的位置)
          </text>

          {/* Coil Spring */}
          <path d={springPath} fill="none" stroke="var(--cat-blue)" strokeWidth="2.8" strokeLinejoin="round" />
          <text x="45" y={(springTop + springBot) / 2 + 3} textAnchor="middle" fill="var(--cat-blue)" fontSize="9.5" fontWeight="600">
            弹簧
          </text>

          {/* Hydraulic Damper Tube with thermal dissipation glow */}
          <line x1="120" y1={bodyY + 20} x2="120" y2={wheelY - 26} stroke="var(--cat-orange)" strokeWidth="3.2" />
          <rect
            x="112"
            y={wheelY - 46}
            width="16"
            height="28"
            rx="2.5"
            fill="var(--cat-orange)"
            fillOpacity={0.12 + damperHeatOpacity * 0.55}
            stroke="var(--cat-orange)"
            strokeWidth="2"
          />
          <text x="150" y={(springTop + springBot) / 2 + 3} textAnchor="middle" fill="var(--cat-orange)" fontSize="9.5" fontWeight="600">
            阻尼筒
          </text>

          {/* Lower control arm */}
          <line x1="36" y1="172" x2="88" y2={wheelY} stroke="var(--foreground)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="36" cy="172" r="3" fill="var(--foreground)" />

          {/* Spinning Wheel */}
          <g transform={`translate(102, ${wheelY}) rotate(${renderState.wheelAngle})`}>
            <circle r="21" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2.8" />
            <line x1="-17" y1="0" x2="17" y2="0" stroke="var(--faint-foreground)" strokeWidth="1.6" />
            <line x1="0" y1="-17" x2="0" y2="17" stroke="var(--faint-foreground)" strokeWidth="1.6" />
            <circle r="5" fill="var(--foreground)" />
          </g>

          {/* Live Scrolling Road Surface with visible speed bump! */}
          <path d={scrollingRoadPath} fill="none" stroke="var(--foreground)" strokeWidth="2.6" strokeLinecap="round" />

          {/* Right: Body vs Road Oscilloscope */}
          <rect x="190" y="14" width="256" height="200" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="204" y="32" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            车厢晃动 vs 路面坑洼对比
          </text>

          <circle cx="212" cy="50" r="3.5" fill="var(--cat-gray)" />
          <text x="220" y="53" fill="var(--muted-foreground)" fontSize="10">路面起伏</text>
          <circle cx="282" cy="50" r="3.5" fill="var(--cat-purple)" />
          <text x="290" y="53" fill="var(--foreground)" fontSize="10" fontWeight="600">车厢实际起伏</text>

          <line x1="205" y1="122" x2="439" y2="122" stroke="var(--border)" strokeDasharray="3 3" />

          <polyline points={toPolyline(renderState.historyRoad)} fill="none" stroke="var(--cat-gray)" strokeWidth="1.8" />
          <polyline points={toPolyline(renderState.historyBody)} fill="none" stroke="var(--cat-purple)" strokeWidth="2.5" />

          <text x="205" y="199" fill={zeta < 0.25 ? 'var(--cat-red)' : 'var(--muted-foreground)'} fontSize="10.5" fontWeight={zeta < 0.25 ? '600' : '400'}>
            {zeta < 0.25 ? '紫线来回弹个不停：弹簧没有阻尼拉住会一直晃！' : '目标：紫线尽量平缓，压过坑洼后一次回稳'}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LabSegmentedControl
              label="模拟路面"
              value={roadType}
              onChange={(v) => {
                setRoadType(v);
                if (v === 'bump') triggerBump();
              }}
              options={[
                { value: 'bump', label: '单个减速带' },
                { value: 'washboard', label: '连续搓板路' },
                { value: 'wave', label: '波浪起伏路' },
              ]}
            />
            {roadType === 'bump' && (
              <button
                type="button"
                onClick={triggerBump}
                className="px-3 py-1 rounded-lg bg-primary text-primary-foreground text-[12px] font-medium hover:opacity-90 cursor-pointer"
              >
                再来一个减速带
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <LabSlider
              label="弹簧软硬（负责托住车重、先吃下冲击）"
              value={stiffness}
              min={12}
              max={75}
              step={2}
              dotColor="var(--cat-blue)"
              onChange={setStiffness}
            />
            <LabSlider
              label="减振器阻尼（像蜂蜜一样拉住弹簧不让连弹）"
              value={damping}
              min={0.6}
              max={14}
              step={0.2}
              formatValue={(v) => v.toFixed(1)}
              dotColor="var(--cat-orange)"
              onChange={setDamping}
            />
          </div>
        </div>
      }
      metrics={[
        { label: '乘坐体感判断', value: dampingRegime, dotColor: zeta < 0.25 ? 'var(--cat-red)' : 'var(--cat-green)' },
        { label: '工程阻尼比 ζ', value: zeta.toFixed(2), sub: '家用车常调在 0.30 ~ 0.60', dotColor: 'var(--cat-orange)' },
        { label: '车厢此刻上下位移', value: `${renderState.bodyDisp.toFixed(1)}`, unit: 'mm', dotColor: 'var(--cat-purple)' },
      ]}
      summary={
        <span>
          {zeta < 0.25
            ? '阻尼太小（就像减振器漏油）：弹簧只会存能量再吐出来，车子压过一个减速带就像坐船一样忽悠七八下，非常容易晕车。'
            : zeta > 0.85
              ? '阻尼调得太硬：几乎不晃，但减速带的硬冲击来不及缓冲就直接顶进了座椅。'
              : `弹簧和阻尼筒配合默契（ζ = ${zeta.toFixed(2)}）：车轮一碰减速带，弹簧先缩进去吃掉冲击，橙色油筒随即把多余弹跳消耗成热量，车厢一次稳住。`}
        </span>
      }
    />
  );
};
