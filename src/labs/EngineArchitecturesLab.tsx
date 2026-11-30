import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

type EngineArch = 'l4' | 'l6' | 'v6' | 'h4' | 'wankel';

interface ArchSpec {
  name: string;
  short: string;
  firingInterval: string;
  balanceLabel: string;
  vibAmp: number;
  cgHeightLabel: string;
  cgPct: number; // lower is better
  lengthPct: number;
  costLabel: string;
  typicalCars: string;
  summary: string;
}

const ARCH_SPECS: Record<EngineArch, ArchSpec> = {
  l4: {
    name: '直列四缸 (L4)',
    short: '直列 L4',
    firingInterval: '180° / 次 (1-3-4-2)',
    balanceLabel: '良好（存在二阶上下振动）',
    vibAmp: 0.42,
    cgHeightLabel: '中等',
    cgPct: 58,
    lengthPct: 54,
    costLabel: '成本最低、维修最便',
    typicalCars: '绝大多数 1.5T / 2.0T 家用车',
    summary:
      '直列四缸只有一套缸盖与配气机构，结构紧凑、成本低；因为活塞上下行程加减速不完全对称，存在垂直方向的「二阶往复惯性力」，高端 2.0T 常加装双平衡轴抵消抖动。',
  },
  l6: {
    name: '直列六缸 (L6)',
    short: '直列 L6',
    firingInterval: '120° / 次 (1-5-3-6-2-4)',
    balanceLabel: '极佳（一阶与二阶天然全平衡）',
    vibAmp: 0.08,
    cgHeightLabel: '偏高',
    cgPct: 62,
    lengthPct: 92,
    costLabel: '机身修长、需纵置机舱',
    typicalCars: '宝马 3.0T、奔驰直六、重型卡车',
    summary:
      '直列六缸每转 120° 就有气缸做功，动力衔接毫无空档，而且一阶与二阶往复惯性力在物理上天然互相抵消。缺点是缸体太长，普通横置前驱车机舱塞不下。',
  },
  v6: {
    name: 'V 型六缸 (60° V6)',
    short: 'V 型 V6',
    firingInterval: '120° / 次',
    balanceLabel: '优秀（结构短粗、需平衡重）',
    vibAmp: 0.22,
    cgHeightLabel: '中偏低',
    cgPct: 50,
    lengthPct: 48,
    costLabel: '双缸盖、成本较高',
    typicalCars: '中大型轿车、硬派越野、性能车',
    summary:
      '把 6 只气缸分成左右两排各 3 缸、呈 60° 夹角共用一根短曲轴，发动机长度几乎比 L4 还短！既能横置也能纵置，但需要两套缸盖、两套凸轮轴与排气歧管，制造成本更高。',
  },
  h4: {
    name: '水平对置四缸 (H4 Boxer)',
    short: '水平对置 H4',
    firingInterval: '180° / 次',
    balanceLabel: '极佳（左右拳击手互相抵消）',
    vibAmp: 0.12,
    cgHeightLabel: '极低',
    cgPct: 24,
    lengthPct: 44,
    costLabel: '横向较宽、换火花塞费工',
    typicalCars: '保时捷 718/911、斯巴鲁全系',
    summary:
      '气缸夹角拉开到 180° 平躺，左右活塞像拳击手出拳一样同时向外、同时向内运动，往复惯性力直接抵消；整机贴地平铺，大幅降低车头重心，弯道侧倾明显更小。',
  },
  wankel: {
    name: '三角转子发动机 (Wankel)',
    short: '转子引擎',
    firingInterval: '输出轴每转 360° 做功 1 次',
    balanceLabel: '丝滑（纯旋转无往复活塞）',
    vibAmp: 0.1,
    cgHeightLabel: '极低',
    cgPct: 28,
    lengthPct: 30,
    costLabel: '体积超小、密封片易磨损',
    typicalCars: '马自达 RX-7 / RX-8、部分增程器',
    summary:
      '取消了活塞连杆，靠一块三角转子在双弧缸体内偏心公转+自转，同时完成进气、压缩、做功、排气。体积小、高转极顺，但三角顶点径向密封片受力大，油耗与排放较难控制。',
  },
};

export const EngineArchitecturesLab: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [arch, setArch] = useState<EngineArch>('l4');
  const [rpm, setRpm] = useState(2000);
  const [angleDeg, setAngleDeg] = useState(0);
  const angleRef = useRef(0);

  useRafLoop((dt) => {
    // Visual angular speed scaled smoothly for clear inspection
    const degPerSec = 90 + (rpm / 6000) * 320;
    angleRef.current = (angleRef.current + degPerSec * dt) % 720;
    setAngleDeg(angleRef.current);
  });

  const spec = ARCH_SPECS[arch];
  const rad = (angleDeg * Math.PI) / 180;

  // Vibration wave points for right-side oscilloscope
  const vibWave = React.useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const px = 294 + (i / 48) * 144;
      const phase = (i / 48) * Math.PI * 6 + rad * 2;
      const secondary = arch === 'l4' ? Math.sin(phase * 2) * 0.6 : 0;
      const yVal = (Math.sin(phase) * 0.4 + secondary) * spec.vibAmp * 26;
      pts.push(`${px.toFixed(1)},${(116 - yVal).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [arch, rad, spec.vibAmp]);

  const handleReset = () => {
    setArch('l4');
    setRpm(2000);
  };

  // Render left-side mechanical cutaway by engine architecture
  const renderMechanism = () => {
    if (arch === 'l4' || arch === 'l6') {
      const count = arch === 'l4' ? 4 : 6;
      const phases = arch === 'l4' ? [0, 180, 180, 0] : [0, 240, 120, 120, 240, 0];
      const firingOffsets = arch === 'l4' ? [0, 540, 180, 360] : [0, 480, 240, 600, 120, 360];
      const spacing = arch === 'l4' ? 46 : 32;
      const startX = 142 - ((count - 1) * spacing) / 2;
      const cylW = arch === 'l4' ? 32 : 23;

      return (
        <g>
          {/* Crankshaft horizontal axis */}
          <line x1={startX - 24} y1="168" x2={startX + (count - 1) * spacing + 24} y2="168" stroke="var(--foreground)" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
          {phases.map((ph, idx) => {
            const cx = startX + idx * spacing;
            const cRad = ((angleDeg + ph) * Math.PI) / 180;
            const pistonY = 92 - Math.cos(cRad) * 18;
            const crankY = 168 - Math.cos(cRad) * 12;
            const cycleDeg = ((angleDeg - firingOffsets[idx]) % 720 + 720) % 720;
            const isFiring = cycleDeg >= 0 && cycleDeg < 130;
            return (
              <g key={idx}>
                <rect x={cx - cylW / 2} y="60" width={cylW} height="76" rx="3" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.6" />
                {isFiring && (
                  <rect x={cx - cylW / 2 + 2} y="62" width={cylW - 4} height={Math.max(6, pistonY - 62)} fill="var(--cat-orange)" opacity="0.55" />
                )}
                <line x1={cx} y1={pistonY + 12} x2={cx} y2={crankY} stroke="var(--muted-foreground)" strokeWidth="3.5" strokeLinecap="round" />
                <rect x={cx - cylW / 2 + 3} y={pistonY} width={cylW - 6} height="14" rx="2" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.5" />
                <circle cx={cx} cy={crankY} r="4.5" fill={isFiring ? 'var(--cat-orange)' : 'var(--cat-blue)'} />
                <text x={cx} y="53" textAnchor="middle" fill="var(--faint-foreground)" fontSize="9.5" className="tabular">
                  #{idx + 1}
                </text>
              </g>
            );
          })}
          {/* CG height reference line */}
          <line x1="28" y1="112" x2="256" y2="112" stroke="var(--cat-purple)" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.65" />
          <text x="34" y="106" fill="var(--cat-purple)" fontSize="10" fontWeight="600">
            重心高度：{spec.cgHeightLabel}
          </text>
          <text x="142" y="204" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">
            {arch === 'l4' ? '1/4 缸同相、2/3 缸同相 · 横置极易布置' : '6 缸一字排开 · 一二阶振动天然自抵消'}
          </text>
        </g>
      );
    }

    if (arch === 'v6') {
      const cx = 142;
      const cy = 158;
      const pinX = cx + Math.sin(rad) * 18;
      const pinY = cy - Math.cos(rad) * 18;
      // Left bank (-30 deg from vertical) & Right bank (+30 deg from vertical)
      const banks = [
        { deg: -30, phase: 0, label: '左列 3 缸', color: 'var(--cat-blue)' },
        { deg: 30, phase: 60, label: '右列 3 缸', color: 'var(--cat-orange)' },
      ];
      return (
        <g>
          {/* V-angle arc */}
          <path d="M 118 82 Q 142 70 166 82" fill="none" stroke="var(--cat-teal)" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x="142" y="68" textAnchor="middle" fill="var(--cat-teal)" fontSize="11" fontWeight="700">
            60° V 夹角
          </text>
          {banks.map((b, i) => {
            const bRad = ((angleDeg + b.phase) * Math.PI) / 180;
            const strokeOffset = -Math.cos(bRad) * 16; // piston displacement along bank axis
            const firing = ((angleDeg + i * 360) % 720) < 150;
            return (
              <g key={b.label} transform={`translate(${cx}, ${cy}) rotate(${b.deg})`}>
                <rect x="-20" y="-114" width="40" height="72" rx="4" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
                {firing && (
                  <rect x="-17" y="-111" width="34" height={Math.max(8, 36 + strokeOffset)} fill="var(--cat-orange)" opacity="0.45" />
                )}
                <line x1="0" y1={-66 + strokeOffset} x2="0" y2="0" stroke="var(--muted-foreground)" strokeWidth="4.5" strokeLinecap="round" />
                <rect x="-17" y={-76 + strokeOffset} width="34" height="18" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.6" />
                <text x="0" y="-122" textAnchor="middle" fill={b.color} fontSize="10.5" fontWeight="600">
                  {b.label}
                </text>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="22" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          <line x1={cx} y1={cy} x2={pinX} y2={pinY} stroke="var(--cat-orange)" strokeWidth="4" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="5" fill="var(--foreground)" />
          <circle cx={pinX} cy={pinY} r="4.5" fill="var(--cat-orange)" />
          <line x1="28" y1="126" x2="256" y2="126" stroke="var(--cat-purple)" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.65" />
          <text x="142" y="204" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">
            两排交错共用一根短曲轴 · 长度比 L4 更紧凑
          </text>
        </g>
      );
    }

    if (arch === 'h4') {
      const cx = 142;
      const cy = 132;
      // Boxer: left & right pistons move symmetrically outward & inward simultaneously!
      const symDist = 48 + Math.cos(rad) * 18;
      const leftPinX = cx - Math.cos(rad) * 14;
      const leftPinY = cy - Math.sin(rad) * 14;
      const rightPinX = cx + Math.cos(rad) * 14;
      const rightPinY = cy + Math.sin(rad) * 14;
      const leftFiring = angleDeg < 160;
      const rightFiring = angleDeg >= 360 && angleDeg < 520;

      return (
        <g>
          {/* Left cylinder */}
          <rect x="34" y={cy - 22} width="76" height="44" rx="4" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          {leftFiring && (
            <rect x="37" y={cy - 19} width={Math.max(8, cx - symDist - 54)} height="38" fill="var(--cat-orange)" opacity="0.5" />
          )}
          {/* Right cylinder */}
          <rect x="174" y={cy - 22} width="76" height="44" rx="4" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          {rightFiring && (
            <rect x={cx + symDist + 16} y={cy - 19} width={Math.max(8, 247 - (cx + symDist + 16))} height="38" fill="var(--cat-orange)" opacity="0.5" />
          )}

          {/* Rods */}
          <line x1={cx - symDist} y1={cy} x2={leftPinX} y2={leftPinY} stroke="var(--cat-blue)" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={cx + symDist} y1={cy} x2={rightPinX} y2={rightPinY} stroke="var(--cat-orange)" strokeWidth="4.5" strokeLinecap="round" />

          {/* Pistons */}
          <rect x={cx - symDist - 16} y={cy - 18} width="18" height="36" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.6" />
          <rect x={cx + symDist - 2} y={cy - 18} width="18" height="36" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.6" />

          {/* Symmetrical force cancel arrows */}
          <text x="142" y="74" textAnchor="middle" fill="var(--cat-green)" fontSize="11.5" fontWeight="700">
            ← 左右同步「对拳」抵消震动 →
          </text>

          {/* Center Crank */}
          <circle cx={cx} cy={cy} r="20" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          <line x1={leftPinX} y1={leftPinY} x2={rightPinX} y2={rightPinY} stroke="var(--foreground)" strokeWidth="3.5" />
          <circle cx={cx} cy={cy} r="4.5" fill="var(--foreground)" />

          {/* Ultra low CG line */}
          <line x1="24" y1="158" x2="260" y2="158" stroke="var(--cat-purple)" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="142" y="176" textAnchor="middle" fill="var(--cat-purple)" fontSize="11" fontWeight="700">
            极低重心线（紧贴底盘，过弯侧倾小）
          </text>
          <text x="142" y="204" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">
            180° 平铺机舱 · 两侧横向空间占用较大
          </text>
        </g>
      );
    }

    // Wankel Rotary Engine
    const cx = 142;
    const cy = 118;
    const eccAngle = rad;
    const rotorAngle = angleDeg / 3; // Eccentric shaft turns 3x faster than rotor
    const rx = cx + Math.cos(eccAngle) * 7.5;
    const ry = cy + Math.sin(eccAngle) * 7.5;

    // Build epitrochoid housing path
    const housingPts: string[] = [];
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const x = cx + 52 * Math.cos(t) + 7.5 * Math.cos(3 * t);
      const y = cy + 42 * Math.sin(t) + 7.5 * Math.sin(3 * t);
      housingPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const housingPath = `${housingPts.join(' ')} Z`;

    return (
      <g>
        {/* Epitrochoid Housing */}
        <path d={housingPath} fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.5" />
        {/* Intake / Exhaust / Spark labels */}
        <text x="58" y="88" fill="var(--cat-blue)" fontSize="10.5" fontWeight="600">进气口</text>
        <text x="58" y="156" fill="var(--cat-gray)" fontSize="10.5" fontWeight="600">排气口</text>
        <text x="208" y="114" fill="var(--cat-orange)" fontSize="10.5" fontWeight="700">火花塞</text>
        <circle cx="198" cy="118" r={4 + 2.5 * Math.abs(Math.sin(rad * 1.5))} fill="var(--cat-orange)" opacity="0.85" />

        {/* Reuleaux Triangle Rotor */}
        <g transform={`translate(${rx.toFixed(1)}, ${ry.toFixed(1)}) rotate(${rotorAngle.toFixed(1)})`}>
          <path
            d="M 0,-36 Q 30,-8 31,18 Q 0,32 -31,18 Q -30,-8 0,-36 Z"
            fill="color-mix(in oklab, var(--cat-teal) 24%, var(--muted))"
            stroke="var(--foreground)"
            strokeWidth="2.2"
          />
          {/* Apex seals */}
          <circle cx="0" cy="-36" r="3" fill="var(--cat-red)" />
          <circle cx="31" cy="18" r="3" fill="var(--cat-red)" />
          <circle cx="-31" cy="18" r="3" fill="var(--cat-red)" />
          {/* Inner gear ring */}
          <circle cx="0" cy="0" r="13" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2" strokeDasharray="4 2" />
        </g>
        <circle cx={cx} cy={cy} r="5" fill="var(--foreground)" />

        <text x="142" y="186" textAnchor="middle" fill="var(--cat-teal)" fontSize="11" fontWeight="600">
          偏心轴转 3 圈 = 三角转子转 1 圈（做功 3 次）
        </text>
        <text x="142" y="204" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">
          红点为径向密封片 · 纯旋转零往复，体积极小
        </text>
      </g>
    );
  };

  return (
    <LabShell
      title="不同发动机结构对比实验台"
      instruction="切换 L4 / L6 / V6 / 水平对置 / 转子发动机，对比它们的机械运动方式、振动波形、重心高度与机舱长度。"
      onReset={handleReset}
      compact={compact}
      stage={
        <svg viewBox="0 0 460 220" className="w-full h-auto block" role="img" aria-label="不同发动机结构对比图">
          {/* Left mechanical panel */}
          <rect x="10" y="10" width="264" height="200" rx="8" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="22" y="28" fill="var(--foreground)" fontSize="12" fontWeight="700">
            {spec.name}
          </text>
          {renderMechanism()}

          {/* Right telemetry comparison panel */}
          <rect x="284" y="10" width="166" height="200" rx="8" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="294" y="29" fill="var(--foreground)" fontSize="11.5" fontWeight="700">
            机舱占用与平顺度
          </text>

          {/* Bar 1: Engine Length */}
          <text x="294" y="49" fill="var(--muted-foreground)" fontSize="10.5">机身长度占用</text>
          <rect x="294" y="54" width="144" height="9" rx="4.5" fill="var(--muted)" />
          <rect x="294" y="54" width={(144 * spec.lengthPct) / 100} height="9" rx="4.5" fill="var(--cat-blue)" />

          {/* Bar 2: CG Height */}
          <text x="294" y="79" fill="var(--muted-foreground)" fontSize="10.5">重心高度（越低越稳）</text>
          <rect x="294" y="84" width="144" height="9" rx="4.5" fill="var(--muted)" />
          <rect x="294" y="84" width={(144 * spec.cgPct) / 100} height="9" rx="4.5" fill="var(--cat-purple)" />

          {/* Vibration oscilloscope */}
          <text x="294" y="106" fill="var(--muted-foreground)" fontSize="10.5">实时机体振动波形</text>
          <rect x="294" y="111" width="144" height="44" rx="5" fill="var(--sunken)" stroke="var(--border)" strokeWidth="1" />
          <line x1="294" y1="133" x2="438" y2="133" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 3" />
          <g transform="translate(0, 17)">
            <polyline
              points={vibWave}
              fill="none"
              stroke={spec.vibAmp <= 0.15 ? 'var(--cat-green)' : spec.vibAmp <= 0.25 ? 'var(--cat-blue)' : 'var(--cat-amber)'}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>

          <text x="294" y="172" fill="var(--faint-foreground)" fontSize="10">代表车型 / 场景</text>
          <text x="294" y="188" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            {spec.typicalCars}
          </text>
          <text x="294" y="203" fill="var(--muted-foreground)" fontSize="10">
            {spec.costLabel}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="发动机结构"
            value={arch}
            onChange={setArch}
            options={[
              { value: 'l4', label: '直列 L4' },
              { value: 'l6', label: '直列 L6' },
              { value: 'v6', label: 'V 型 V6' },
              { value: 'h4', label: '水平对置 H4' },
              { value: 'wankel', label: '转子引擎' },
            ]}
          />
          <LabSlider
            label="观察转速"
            value={rpm}
            min={800}
            max={6000}
            step={200}
            unit="RPM"
            dotColor="var(--cat-orange)"
            onChange={setRpm}
          />
        </div>
      }
      metrics={[
        { label: '点火间隔 / 顺序', value: spec.firingInterval, dotColor: 'var(--cat-orange)' },
        { label: '运转平顺性', value: spec.balanceLabel, dotColor: 'var(--cat-green)' },
        { label: '重心高度', value: spec.cgHeightLabel, dotColor: 'var(--cat-purple)' },
        { label: '当前转速', value: `${rpm}`, unit: 'RPM', dotColor: 'var(--cat-blue)' },
      ]}
      summary={spec.summary}
    />
  );
};
