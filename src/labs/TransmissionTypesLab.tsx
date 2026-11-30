import React, { useState, useRef, useMemo } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';
import { buildGearPath } from '../utils/geometry';

type GearboxType = 'at' | 'dct' | 'cvt' | 'mt' | 'ecvt';

interface GearboxMeta {
  name: string;
  tagline: string;
  coreLink: string;
  smoothness: string;
  efficiency: string;
  torqueCap: string;
  summary: string;
}

const GEARBOX_META: Record<GearboxType, GearboxMeta> = {
  at: {
    name: 'AT 液力自动变速箱',
    tagline: '像两台泡在油里的风扇先温柔起步，再靠行星齿轮切换挡位',
    coreLink: '液力变矩器（油液）+ 行星齿轮排',
    smoothness: '极佳（低速靠油液缓冲，堵车不顿挫）',
    efficiency: '约 88%–93%（高速锁止后省油）',
    torqueCap: '极高 · 大排量/越野首选',
    summary:
      '起步时发动机带动「泵轮」把油液甩向对面「涡轮」，靠流动的油柔顺带走车轮，堵车半联动绝不磨离合片；车速起来后内部锁止离合器直接硬连省油，后端靠行星齿轮排切挡。',
  },
  dct: {
    name: 'DCT 双离合变速箱',
    tagline: '两台手动变速箱合体接力：当前挡发力时，下一挡早已提前咬好待命',
    coreLink: '双离合压盘（K1 奇挡 / K2 偶挡）',
    smoothness: '换挡极快（湿式泡油比干式耐堵车）',
    efficiency: '约 93%–96%（齿轮直连极省油）',
    torqueCap: '湿式高（400–600+ N·m）/ 干式偏低',
    summary:
      '把奇数挡（1-3-5）装在上轴连离合器 K1，偶数挡（2-4-6）装在下轴连离合器 K2。当 K1 夹紧用当前挡推车时，下轴早已把下一挡齿轮提前咬死待命，升挡只需毫秒级交替松夹 K1/K2。',
  },
  cvt: {
    name: 'CVT 无级变速箱',
    tagline: '没有固定齿轮，靠两对「漏斗形锥盘」左右挤合把钢带顶高或放低',
    coreLink: '两对可变径锥轮 + 推力钢带',
    smoothness: '天花板（全程丝滑无任何换挡台阶）',
    efficiency: '约 85%–90%',
    torqueCap: '中低 · 忌频繁地板油防钢带打滑',
    summary:
      '拖动车速看左侧剖面：车速升高时，主动轴两片锥盘向中间夹紧，把钢带硬挤到外圈大半径；从动轴两片锥盘同时松开，钢带落进小半径槽底，传动比像调收音机旋钮一样连续变化。',
  },
  mt: {
    name: 'MT 手动变速箱',
    tagline: '左脚踩离合断开引擎，右手拨动同步器滑套把目标齿轮锁死到输出轴',
    coreLink: '单片摩擦离合器 + 同步器滑套',
    smoothness: '全看脚法（每次换挡都有动力中断）',
    efficiency: '约 95%–97%（机械效率最高）',
    torqueCap: '高 · 结构最简单皮实',
    summary:
      '几对不同大小的常啮合齿轮一直咬在一起空转，只有被绿色「同步器滑套」套住锁死的那一对才会把扭矩传给输出轴。点击下方模拟踩离合换挡，可以看到断开与切换过程。',
  },
  ecvt: {
    name: 'E-CVT 混动功率分流',
    tagline: '里面压根没有钢带！靠一组行星齿轮 + 两台电机无缝调速、削峰填谷',
    coreLink: '行星排功率分流 + MG1/MG2 双电机',
    smoothness: '极佳（低速纯电起步，零换挡感）',
    efficiency: '市区综合油耗极低',
    torqueCap: '由驱动电机 MG2 与发动机共同决定',
    summary:
      '30 km/h 以下发动机直接熄火，电池推 MG2 电机安静纯电跑；中高速时发动机启动，通过中间行星齿轮把动力兵分两路——一路机械直推车轮，一路带动 MG1 发电并无级调节发动机转速。',
  },
};

export const TransmissionTypesLab: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [gbType, setGbType] = useState<GearboxType>('at');
  const [speedKmh, setSpeedKmh] = useState(50);
  const [clutchPressed, setClutchPressed] = useState(false);
  const [spinDeg, setSpinDeg] = useState(0);
  const spinRef = useRef(0);

  useRafLoop((dt) => {
    const rate = 60 + speedKmh * 2.4;
    spinRef.current = (spinRef.current + rate * dt) % 36000;
    setSpinDeg(spinRef.current);
  });

  // Real gear tooth SVG paths via buildGearPath
  const sunGear = useMemo(() => buildGearPath(12, 2.5, 4), []);
  const planetGear = useMemo(() => buildGearPath(9, 2.5, 3), []);
  const smallGear = useMemo(() => buildGearPath(11, 2.4, 4), []);
  const medGear = useMemo(() => buildGearPath(15, 2.4, 4), []);
  const bigGear = useMemo(() => buildGearPath(19, 2.4, 5), []);

  const meta = GEARBOX_META[gbType];
  const speedNorm = (speedKmh - 5) / 135; // 0..1

  // Stepped gear 1..6 derived from speed
  const gearIdx =
    speedKmh < 22 ? 1 : speedKmh < 42 ? 2 : speedKmh < 65 ? 3 : speedKmh < 90 ? 4 : speedKmh < 115 ? 5 : 6;
  const isOddGear = gearIdx % 2 === 1;
  const nextGear = Math.min(6, gearIdx + 1);

  const inRot = spinDeg;
  const outRot = spinDeg * (0.35 + speedNorm * 0.95);
  const flowDash = -(spinDeg * 0.45);

  const handleReset = () => {
    setGbType('at');
    setSpeedKmh(50);
    setClutchPressed(false);
  };

  // Helper: quick jump to next gear for stepped gearboxes so user clearly sees the shift transition
  const jumpNextGear = () => {
    const targets = [14, 32, 54, 78, 102, 128];
    const nextIdx = gearIdx >= 6 ? 0 : gearIdx;
    setSpeedKmh(targets[nextIdx]);
  };

  const renderDiagram = () => {
    // 1. AT: Liquid Fan Torque Converter + Real Planetary Gear Set
    if (gbType === 'at') {
      const locked = speedKmh >= 45;
      const carrierRot = outRot * 0.55;
      return (
        <g>
          {/* Engine Input Shaft */}
          <rect x="20" y="138" width="66" height="24" rx="4" fill="var(--cat-orange)" opacity="0.2" stroke="var(--cat-orange)" strokeWidth="2" />
          <text x="53" y="154" textAnchor="middle" fill="var(--cat-orange)" fontSize="12" fontWeight="700">发动机</text>
          <line x1="86" y1="150" x2="128" y2="150" stroke="var(--cat-orange)" strokeWidth="7" strokeLinecap="round" />

          {/* STEP 1: Hydraulic Torque Converter Cutaway */}
          <rect
            x="116"
            y="62"
            width="202"
            height="176"
            rx="28"
            fill="color-mix(in oklab, var(--cat-amber) 12%, var(--card))"
            stroke="var(--cat-amber)"
            strokeWidth="2.5"
          />
          <text x="217" y="50" textAnchor="middle" fill="var(--cat-amber)" fontSize="13" fontWeight="700">
            ① 液力变矩器（装满液压油的密封壳）
          </text>

          {/* Left Impeller (Pump Fan connected to engine) */}
          <g transform="translate(162, 150)">
            <ellipse cx="0" cy="0" rx="22" ry="56" fill="color-mix(in oklab, var(--cat-orange) 18%, var(--card))" stroke="var(--cat-orange)" strokeWidth="2.5" />
            {[-38, -19, 0, 19, 38].map((by) => {
              const shift = Math.sin((inRot * Math.PI) / 180 + by) * 6;
              return (
                <line
                  key={by}
                  x1="-14"
                  y1={by + shift * 0.4}
                  x2="14"
                  y2={by - shift * 0.4}
                  stroke="var(--cat-orange)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
            <text x="0" y="76" textAnchor="middle" fill="var(--cat-orange)" fontSize="11" fontWeight="700">主动泵轮</text>
            <text x="0" y="90" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">(吹油的电扇)</text>
          </g>

          {/* Animated Fluid Flow Arrows between Pump and Turbine */}
          <g opacity={locked ? 0.35 : 0.95}>
            <path
              d="M 188 106 Q 217 92 246 106"
              fill="none"
              stroke="var(--cat-amber)"
              strokeWidth="4.5"
              strokeDasharray="9 7"
              strokeDashoffset={flowDash}
              strokeLinecap="round"
            />
            <polygon points="242,99 254,107 241,113" fill="var(--cat-amber)" />
            <path
              d="M 246 194 Q 217 208 188 194"
              fill="none"
              stroke="var(--cat-amber)"
              strokeWidth="4"
              strokeDasharray="9 7"
              strokeDashoffset={flowDash}
              strokeLinecap="round"
            />
            <polygon points="192,201 180,193 193,187" fill="var(--cat-amber)" />
            <text x="217" y="84" textAnchor="middle" fill="var(--cat-amber)" fontSize="10.5" fontWeight="700">
              高速油液推向对面 →
            </text>
          </g>

          {/* Lock-up Clutch Bridge (Engages above 45 km/h) */}
          <rect
            x="184"
            y="141"
            width="66"
            height="18"
            rx="4"
            fill={locked ? 'var(--cat-green)' : 'var(--muted)'}
            stroke={locked ? 'var(--cat-green)' : 'var(--border)'}
            strokeWidth="1.5"
            opacity={locked ? 0.95 : 0.45}
          />
          <text x="217" y="154" textAnchor="middle" fill={locked ? '#fff' : 'var(--faint-foreground)'} fontSize="10" fontWeight="700">
            {locked ? '锁止直连' : '油液滑差'}
          </text>

          {/* Right Turbine (Driven Fan) */}
          <g transform="translate(272, 150)">
            <ellipse cx="0" cy="0" rx="22" ry="56" fill="color-mix(in oklab, var(--cat-blue) 18%, var(--card))" stroke="var(--cat-blue)" strokeWidth="2.5" />
            {[-38, -19, 0, 19, 38].map((by) => {
              const shift = Math.sin((outRot * Math.PI) / 180 + by) * 6;
              return (
                <line
                  key={by}
                  x1="-14"
                  y1={by - shift * 0.4}
                  x2="14"
                  y2={by + shift * 0.4}
                  stroke="var(--cat-blue)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
            <text x="0" y="76" textAnchor="middle" fill="var(--cat-blue)" fontSize="11" fontWeight="700">从动涡轮</text>
            <text x="0" y="90" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">(被油吹转)</text>
          </g>

          {/* Shaft into Planetary Gear Set */}
          <line x1="296" y1="150" x2="364" y2="150" stroke="var(--foreground)" strokeWidth="6" />
          <polygon points="356,143 368,150 356,157" fill="var(--foreground)" />

          {/* STEP 2: Real Planetary Gear Set */}
          <text x="436" y="50" textAnchor="middle" fill="var(--cat-purple)" fontSize="13" fontWeight="700">
            ② 行星齿轮排（切换 {gearIdx} 挡）
          </text>
          <g transform="translate(436, 150)">
            {/* Outer Ring Gear */}
            <circle r="70" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="6" strokeDasharray="10 4" />
            <circle r="60" fill="var(--background)" stroke="var(--cat-purple)" strokeWidth="1.5" opacity="0.5" />
            {/* 3 Orbiting Real Planet Gears */}
            <g transform={`rotate(${carrierRot})`}>
              {[0, 120, 240].map((a) => {
                const radA = (a * Math.PI) / 180;
                const px = Math.cos(radA) * 38;
                const py = Math.sin(radA) * 38;
                return (
                  <g key={a} transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${-inRot * 1.15})`}>
                    <path d={planetGear} fill="var(--cat-blue)" fillOpacity="0.25" stroke="var(--cat-blue)" strokeWidth="1.8" />
                    <line x1="0" y1="0" x2="8" y2="0" stroke="var(--cat-blue)" strokeWidth="2.2" />
                  </g>
                );
              })}
            </g>
            {/* Center Real Sun Gear */}
            <g transform={`rotate(${inRot})`}>
              <path d={sunGear} fill="var(--cat-orange)" fillOpacity="0.28" stroke="var(--cat-orange)" strokeWidth="1.8" />
              <line x1="0" y1="0" x2="11" y2="0" stroke="var(--cat-orange)" strokeWidth="2.5" />
            </g>
            <circle r="4" fill="var(--foreground)" />
          </g>
          <text x="436" y="236" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
            靠多片离合器锁止太阳轮 / 齿圈 / 行星架组合出 6–10 个挡位
          </text>

          {/* Output to Wheels */}
          <line x1="508" y1="150" x2="532" y2="150" stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
          <rect x="530" y="136" width="54" height="28" rx="4" fill="var(--cat-blue)" opacity="0.2" stroke="var(--cat-blue)" strokeWidth="2" />
          <text x="557" y="154" textAnchor="middle" fill="var(--cat-blue)" fontSize="12" fontWeight="700">车轮</text>

          {/* Bottom intuitive takeaway banner */}
          <rect x="24" y="264" width="552" height="28" rx="6" fill="var(--sunken)" stroke="var(--border)" />
          <text x="300" y="282" textAnchor="middle" fill={locked ? 'var(--cat-green)' : 'var(--cat-amber)'} fontSize="11.5" fontWeight="600">
            {locked
              ? `当前 ${speedKmh} km/h（${gearIdx} 挡）：变矩器内部「锁止离合器」已夹紧直连，消除搅油损耗更省油`
              : `当前 ${speedKmh} km/h（${gearIdx} 挡）：纯靠油液柔性传力 + 增扭，哪怕天天堵车起步也极其丝滑不烧片`}
          </text>
        </g>
      );
    }

    // 2. DCT: Dual Clutch (K1 Odd Shaft + K2 Even Shaft + Visible Pre-selected Next Gear!)
    if (gbType === 'dct') {
      const k1Gap = isOddGear ? 0 : 12; // 0 = clamped tight, 12 = disengaged gap
      const k2Gap = !isOddGear ? 0 : 12;
      return (
        <g>
          {/* Engine Flywheel Left */}
          <rect x="18" y="122" width="58" height="56" rx="6" fill="var(--cat-orange)" opacity="0.18" stroke="var(--cat-orange)" strokeWidth="2" />
          <text x="47" y="146" textAnchor="middle" fill="var(--cat-orange)" fontSize="12" fontWeight="700">发动机</text>
          <text x="47" y="163" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">输入飞轮</text>

          {/* Split power into Upper K1 & Lower K2 */}
          <path d="M 76 150 H 98 V 98 H 126" fill="none" stroke={isOddGear ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth={isOddGear ? 6 : 3} />
          <path d="M 76 150 H 98 V 202 H 126" fill="none" stroke={!isOddGear ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth={!isOddGear ? 6 : 3} />

          {/* UPPER PATH: Clutch K1 (Odd Gears 1-3-5) */}
          <g>
            <text x="150" y="52" textAnchor="middle" fill={isOddGear ? 'var(--cat-orange)' : 'var(--faint-foreground)'} fontSize="12" fontWeight="700">
              离合器 K1 {isOddGear ? '（夹紧传力中）' : '（松开待命）'}
            </text>
            {/* Friction Plates */}
            <rect x="128" y="74" width="10" height="48" rx="2" fill="var(--foreground)" opacity="0.8" />
            <rect
              x={140 + k1Gap}
              y="74"
              width="12"
              height="48"
              rx="2"
              fill={isOddGear ? 'var(--cat-orange)' : 'var(--muted-foreground)'}
            />
            {/* Upper Odd Shaft */}
            <line
              x1={152 + k1Gap}
              y1="98"
              x2="474"
              y2="98"
              stroke={isOddGear ? 'var(--cat-orange)' : 'var(--border)'}
              strokeWidth={isOddGear ? 5.5 : 3}
              strokeDasharray={isOddGear ? '12 7' : undefined}
              strokeDashoffset={isOddGear ? flowDash : 0}
            />
            {/* 3 Odd Gears (1, 3, 5) */}
            {[
              { g: 1, x: 238, path: bigGear },
              { g: 3, x: 326, path: medGear },
              { g: 5, x: 414, path: smallGear },
            ].map((item) => {
              const isActive = gearIdx === item.g;
              const isPreselected = !isOddGear && nextGear === item.g;
              return (
                <g key={item.g} transform={`translate(${item.x}, 98)`}>
                  {(isActive || isPreselected) && (
                    <rect
                      x="-32"
                      y="-34"
                      width="64"
                      height="68"
                      rx="8"
                      fill={isActive ? 'color-mix(in oklab, var(--cat-orange) 14%, transparent)' : 'color-mix(in oklab, var(--cat-green) 12%, transparent)'}
                      stroke={isActive ? 'var(--cat-orange)' : 'var(--cat-green)'}
                      strokeWidth="2"
                      strokeDasharray={isPreselected ? '5 3' : undefined}
                    />
                  )}
                  <g transform={`rotate(${isActive ? inRot : inRot * 0.35})`}>
                    <path
                      d={item.path}
                      fill={isActive ? 'var(--cat-orange)' : 'var(--muted)'}
                      fillOpacity={isActive ? 0.3 : 0.7}
                      stroke={isActive ? 'var(--cat-orange)' : isPreselected ? 'var(--cat-green)' : 'var(--muted-foreground)'}
                      strokeWidth={isActive || isPreselected ? 2 : 1.2}
                    />
                  </g>
                  <text x="0" y="5" textAnchor="middle" fill="var(--foreground)" fontSize="11.5" fontWeight="700">
                    {item.g}挡
                  </text>
                  {isActive && (
                    <text x="0" y="-39" textAnchor="middle" fill="var(--cat-orange)" fontSize="10.5" fontWeight="700">
                      正在发力
                    </text>
                  )}
                  {isPreselected && (
                    <text x="0" y="-39" textAnchor="middle" fill="var(--cat-green)" fontSize="10.5" fontWeight="700">
                      已提前挂好!
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* LOWER PATH: Clutch K2 (Even Gears 2-4-6) */}
          <g>
            <text x="150" y="248" textAnchor="middle" fill={!isOddGear ? 'var(--cat-blue)' : 'var(--faint-foreground)'} fontSize="12" fontWeight="700">
              离合器 K2 {!isOddGear ? '（夹紧传力中）' : '（松开待命）'}
            </text>
            <rect x="128" y="178" width="10" height="48" rx="2" fill="var(--foreground)" opacity="0.8" />
            <rect
              x={140 + k2Gap}
              y="178"
              width="12"
              height="48"
              rx="2"
              fill={!isOddGear ? 'var(--cat-blue)' : 'var(--muted-foreground)'}
            />
            <line
              x1={152 + k2Gap}
              y1="202"
              x2="474"
              y2="202"
              stroke={!isOddGear ? 'var(--cat-blue)' : 'var(--border)'}
              strokeWidth={!isOddGear ? 5.5 : 3}
              strokeDasharray={!isOddGear ? '12 7' : undefined}
              strokeDashoffset={!isOddGear ? flowDash : 0}
            />
            {[
              { g: 2, x: 238, path: bigGear },
              { g: 4, x: 326, path: medGear },
              { g: 6, x: 414, path: smallGear },
            ].map((item) => {
              const isActive = gearIdx === item.g;
              const isPreselected = isOddGear && nextGear === item.g;
              return (
                <g key={item.g} transform={`translate(${item.x}, 202)`}>
                  {(isActive || isPreselected) && (
                    <rect
                      x="-32"
                      y="-34"
                      width="64"
                      height="68"
                      rx="8"
                      fill={isActive ? 'color-mix(in oklab, var(--cat-blue) 14%, transparent)' : 'color-mix(in oklab, var(--cat-green) 12%, transparent)'}
                      stroke={isActive ? 'var(--cat-blue)' : 'var(--cat-green)'}
                      strokeWidth="2"
                      strokeDasharray={isPreselected ? '5 3' : undefined}
                    />
                  )}
                  <g transform={`rotate(${isActive ? inRot : inRot * 0.35})`}>
                    <path
                      d={item.path}
                      fill={isActive ? 'var(--cat-blue)' : 'var(--muted)'}
                      fillOpacity={isActive ? 0.3 : 0.7}
                      stroke={isActive ? 'var(--cat-blue)' : isPreselected ? 'var(--cat-green)' : 'var(--muted-foreground)'}
                      strokeWidth={isActive || isPreselected ? 2 : 1.2}
                    />
                  </g>
                  <text x="0" y="5" textAnchor="middle" fill="var(--foreground)" fontSize="11.5" fontWeight="700">
                    {item.g}挡
                  </text>
                  {isActive && (
                    <text x="0" y="48" textAnchor="middle" fill="var(--cat-blue)" fontSize="10.5" fontWeight="700">
                      正在发力
                    </text>
                  )}
                  {isPreselected && (
                    <text x="0" y="48" textAnchor="middle" fill="var(--cat-green)" fontSize="10.5" fontWeight="700">
                      已提前挂好!
                    </text>
                  )}
                </g>
              );
            })}
          </g>

          {/* Merge to Output Wheel */}
          <path d="M 474 98 H 496 V 202 H 474" fill="none" stroke="var(--foreground)" strokeWidth="4" />
          <line x1="496" y1="150" x2="530" y2="150" stroke="var(--cat-green)" strokeWidth="7" strokeLinecap="round" />
          <rect x="528" y="134" width="56" height="32" rx="5" fill="var(--cat-green)" opacity="0.2" stroke="var(--cat-green)" strokeWidth="2" />
          <text x="556" y="154" textAnchor="middle" fill="var(--cat-green)" fontSize="12" fontWeight="700">车轮</text>

          {/* Bottom status bar */}
          <rect x="24" y="264" width="552" height="28" rx="6" fill="var(--sunken)" stroke="var(--border)" />
          <text x="300" y="282" textAnchor="middle" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            现在由「{isOddGear ? 'K1 奇数轴' : 'K2 偶数轴'}」挂 {gearIdx} 挡发力；另一根轴已把 {nextGear} 挡提前咬好，升挡只需 0.1 秒交替切换 K1/K2！
          </text>
        </g>
      );
    }

    // 3. CVT: Left = V-Pulley Cross-Section (shows cones squeezing belt up/down!) + Right = Side Belt View
    if (gbType === 'cvt') {
      const rPrim = 20 + speedNorm * 36; // 20..56
      const rSec = 58 - speedNorm * 36;  // 58..22
      const ratioVal = (rSec / rPrim).toFixed(2);
      // Cone squeeze half-gap: narrower gap pushes belt outward (larger radius)
      const primGap = 24 - speedNorm * 14; // 24..10
      const secGap = 10 + speedNorm * 14;  // 10..24

      return (
        <g>
          {/* LEFT PANEL: V-Groove Cone Pulley Cutaway (Top-down cross section) */}
          <rect x="16" y="22" width="270" height="226" rx="10" fill="var(--card)" stroke="var(--border)" />
          <text x="151" y="42" textAnchor="middle" fill="var(--foreground)" fontSize="12.5" fontWeight="700">
            剖面视角：两片「漏斗锥盘」挤高/放低钢带
          </text>

          {/* Top Pulley (Engine Primary Cone) */}
          <g transform="translate(151, 96)">
            <line x1="-112" y1="0" x2="112" y2="0" stroke="var(--foreground)" strokeWidth="5" opacity="0.5" />
            {/* Left Fixed Cone Half */}
            <polygon points={`${-primGap - 22},-34 ${-primGap},-34 ${-primGap - 10},-8 ${-primGap - 22},-8`} fill="color-mix(in oklab, var(--cat-orange) 26%, var(--muted))" stroke="var(--cat-orange)" strokeWidth="2" />
            <polygon points={`${-primGap - 22},34 ${-primGap},34 ${-primGap - 10},8 ${-primGap - 22},8`} fill="color-mix(in oklab, var(--cat-orange) 26%, var(--muted))" stroke="var(--cat-orange)" strokeWidth="2" />
            {/* Right Movable Hydraulic Cone Half */}
            <polygon points={`${primGap + 22},-34 ${primGap},-34 ${primGap + 10},-8 ${primGap + 22},-8`} fill="color-mix(in oklab, var(--cat-orange) 42%, var(--muted))" stroke="var(--cat-orange)" strokeWidth="2" />
            <polygon points={`${primGap + 22},34 ${primGap},34 ${primGap + 10},8 ${primGap + 22},8`} fill="color-mix(in oklab, var(--cat-orange) 42%, var(--muted))" stroke="var(--cat-orange)" strokeWidth="2" />
            {/* Steel Belt Cross-section wedged in the V groove (moves radially outward as cones squeeze!) */}
            <rect x="-8" y={-(10 + speedNorm * 22)} width="16" height="9" rx="2" fill="var(--cat-teal)" stroke="var(--foreground)" strokeWidth="1.3" />
            <rect x="-8" y={1 + speedNorm * 22} width="16" height="9" rx="2" fill="var(--cat-teal)" stroke="var(--foreground)" strokeWidth="1.3" />
            {/* Hydraulic squeeze arrows */}
            <text x="-80" y="-12" textAnchor="middle" fill="var(--cat-orange)" fontSize="10.5" fontWeight="700">发动机</text>
            <text x="-80" y="2" textAnchor="middle" fill="var(--cat-orange)" fontSize="10">主动锥盘</text>
            <text x="80" y="-4" textAnchor="middle" fill="var(--cat-teal)" fontSize="10.5" fontWeight="700">
              {speedNorm > 0.5 ? '← 液压夹紧' : '液压松开 →'}
            </text>
            <text x="80" y="10" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5">
              {speedNorm > 0.5 ? '钢带被挤向外圈' : '钢带落回小槽'}
            </text>
          </g>

          {/* Vertical Steel Belt connecting top & bottom cones */}
          <line x1="146" y1={106 + speedNorm * 22} x2="146" y2={196 - (1 - speedNorm) * 22} stroke="var(--cat-teal)" strokeWidth="4" strokeDasharray="7 5" strokeDashoffset={flowDash} />
          <line x1="156" y1={106 + speedNorm * 22} x2="156" y2={196 - (1 - speedNorm) * 22} stroke="var(--cat-teal)" strokeWidth="4" strokeDasharray="7 5" strokeDashoffset={-flowDash} />

          {/* Bottom Pulley (Wheel Secondary Cone) */}
          <g transform="translate(151, 200)">
            <line x1="-112" y1="0" x2="112" y2="0" stroke="var(--foreground)" strokeWidth="5" opacity="0.5" />
            <polygon points={`${-secGap - 22},-34 ${-secGap},-34 ${-secGap - 10},-8 ${-secGap - 22},-8`} fill="color-mix(in oklab, var(--cat-blue) 26%, var(--muted))" stroke="var(--cat-blue)" strokeWidth="2" />
            <polygon points={`${-secGap - 22},34 ${-secGap},34 ${-secGap - 10},8 ${-secGap - 22},8`} fill="color-mix(in oklab, var(--cat-blue) 26%, var(--muted))" stroke="var(--cat-blue)" strokeWidth="2" />
            <polygon points={`${secGap + 22},-34 ${secGap},-34 ${secGap + 10},-8 ${secGap + 22},-8`} fill="color-mix(in oklab, var(--cat-blue) 42%, var(--muted))" stroke="var(--cat-blue)" strokeWidth="2" />
            <polygon points={`${secGap + 22},34 ${secGap},34 ${secGap + 10},8 ${secGap + 22},8`} fill="color-mix(in oklab, var(--cat-blue) 42%, var(--muted))" stroke="var(--cat-blue)" strokeWidth="2" />
            <rect x="-8" y={-(10 + (1 - speedNorm) * 22)} width="16" height="9" rx="2" fill="var(--cat-teal)" stroke="var(--foreground)" strokeWidth="1.3" />
            <rect x="-8" y={1 + (1 - speedNorm) * 22} width="16" height="9" rx="2" fill="var(--cat-teal)" stroke="var(--foreground)" strokeWidth="1.3" />
            <text x="-80" y="-8" textAnchor="middle" fill="var(--cat-blue)" fontSize="10.5" fontWeight="700">车轮端</text>
            <text x="-80" y="6" textAnchor="middle" fill="var(--cat-blue)" fontSize="10">从动锥盘</text>
            <text x="80" y="2" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
              {speedNorm > 0.5 ? '松开变小轮 → 跑快' : '夹紧变大轮 → 劲大'}
            </text>
          </g>

          {/* RIGHT PANEL: Side View Belt Running */}
          <rect x="300" y="22" width="284" height="226" rx="10" fill="var(--card)" stroke="var(--border)" />
          <text x="442" y="42" textAnchor="middle" fill="var(--foreground)" fontSize="12.5" fontWeight="700">
            侧面视角：钢带等效大小连续变化
          </text>
          {/* Steel belt upper/lower spans */}
          <line x1="376" y1={142 - rPrim} x2="508" y2={142 - rSec} stroke="var(--cat-teal)" strokeWidth="6" strokeDasharray="10 6" strokeDashoffset={flowDash} />
          <line x1="376" y1={142 + rPrim} x2="508" y2={142 + rSec} stroke="var(--cat-teal)" strokeWidth="6" strokeDasharray="10 6" strokeDashoffset={-flowDash} />

          {/* Primary Pulley Circle */}
          <circle cx="376" cy="142" r="58" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="4 4" />
          <g transform={`translate(376, 142) rotate(${inRot})`}>
            <circle r={rPrim} fill="color-mix(in oklab, var(--cat-orange) 20%, var(--card))" stroke="var(--cat-orange)" strokeWidth="3.5" />
            <line x1="0" y1="0" x2={rPrim - 3} y2="0" stroke="var(--cat-orange)" strokeWidth="3" strokeLinecap="round" />
            <circle r="4" fill="var(--cat-orange)" />
          </g>
          <text x="376" y="220" textAnchor="middle" fill="var(--cat-orange)" fontSize="11" fontWeight="700">主动轮</text>

          {/* Secondary Pulley Circle */}
          <circle cx="508" cy="142" r="58" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="4 4" />
          <g transform={`translate(508, 142) rotate(${outRot})`}>
            <circle r={rSec} fill="color-mix(in oklab, var(--cat-blue) 20%, var(--card))" stroke="var(--cat-blue)" strokeWidth="3.5" />
            <line x1="0" y1="0" x2={rSec - 3} y2="0" stroke="var(--cat-blue)" strokeWidth="3" strokeLinecap="round" />
            <circle r="4" fill="var(--cat-blue)" />
          </g>
          <text x="508" y="220" textAnchor="middle" fill="var(--cat-blue)" fontSize="11" fontWeight="700">从动轮</text>

          <text x="442" y="238" textAnchor="middle" fill="var(--cat-teal)" fontSize="11.5" fontWeight="700">
            实时无级速比 = {ratioVal} : 1
          </text>

          {/* Bottom bar */}
          <rect x="24" y="264" width="552" height="28" rx="6" fill="var(--sunken)" stroke="var(--border)" />
          <text x="300" y="282" textAnchor="middle" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            {speedNorm < 0.35
              ? '低速起步：主动锥盘松开变小轮、从动锥盘夹紧变大轮（小带大 → 推力大）'
              : speedNorm > 0.65
                ? '高速巡航：主动锥盘夹紧变大轮、从动锥盘松开变小轮（大带小 → 压低引擎转速省油）'
                : '中速平滑过渡：锥盘无级滑动，全程像单车自动连续变盘，找不到换挡顿挫'}
          </text>
        </g>
      );
    }

    // 4. MT: Manual Clutch + 3 Real Meshed Gear Pairs + Synchronizer Sleeve
    if (gbType === 'mt') {
      const pairIdx = gearIdx <= 2 ? 0 : gearIdx <= 4 ? 1 : 2;
      const pairXs = [242, 344, 446];
      const activeX = pairXs[pairIdx];
      const clutchGap = clutchPressed ? 16 : 0;

      return (
        <g>
          {/* Engine */}
          <rect x="18" y="84" width="60" height="44" rx="6" fill="var(--cat-orange)" opacity="0.18" stroke="var(--cat-orange)" strokeWidth="2" />
          <text x="48" y="110" textAnchor="middle" fill="var(--cat-orange)" fontSize="12" fontWeight="700">发动机</text>
          <line x1="78" y1="106" x2="118" y2="106" stroke="var(--cat-orange)" strokeWidth="6" />

          {/* Manual Clutch Disc */}
          <rect x="118" y="76" width="10" height="60" rx="2" fill="var(--foreground)" opacity="0.85" />
          <rect x={130 + clutchGap} y="76" width="12" height="60" rx="2" fill={clutchPressed ? 'var(--cat-red)' : 'var(--cat-amber)'} />
          <text x="132" y="64" textAnchor="middle" fill={clutchPressed ? 'var(--cat-red)' : 'var(--cat-amber)'} fontSize="11.5" fontWeight="700">
            {clutchPressed ? '已踩离合（动力断开）' : '脚松离合（咬紧传力）'}
          </text>

          {/* Upper Input Shaft */}
          <line
            x1={142 + clutchGap}
            y1="106"
            x2="482"
            y2="106"
            stroke={clutchPressed ? 'var(--border)' : 'var(--cat-orange)'}
            strokeWidth="6"
          />
          {/* Lower Output Shaft */}
          <line
            x1="184"
            y1="194"
            x2="528"
            y2="194"
            stroke={clutchPressed ? 'var(--border)' : 'var(--cat-blue)'}
            strokeWidth="6"
          />

          {/* 3 Meshed Real Gear Pairs */}
          {[
            { idx: 0, label: '低速挡 (1–2)', x: 242, topG: smallGear, botG: bigGear, rTop: 28, rBot: 46 },
            { idx: 1, label: '中速挡 (3–4)', x: 344, topG: medGear, botG: medGear, rTop: 37, rBot: 37 },
            { idx: 2, label: '高速挡 (5–6)', x: 446, topG: bigGear, botG: smallGear, rTop: 46, rBot: 28 },
          ].map((p) => {
            const active = pairIdx === p.idx && !clutchPressed;
            const rotTop = clutchPressed ? inRot * 0.15 : inRot;
            const rotBot = clutchPressed ? outRot * 0.4 : -inRot * (p.rTop / p.rBot);
            return (
              <g key={p.idx}>
                <text x={p.x} y="54" textAnchor="middle" fill={active ? 'var(--foreground)' : 'var(--faint-foreground)'} fontSize="11" fontWeight={active ? '700' : '500'}>
                  {p.label}
                </text>
                <g transform={`translate(${p.x}, 106) rotate(${rotTop})`}>
                  <path d={p.topG} fill={active ? 'var(--cat-orange)' : 'var(--muted)'} fillOpacity={active ? 0.28 : 0.6} stroke={active ? 'var(--cat-orange)' : 'var(--muted-foreground)'} strokeWidth={active ? 2 : 1.2} />
                </g>
                <g transform={`translate(${p.x}, 194) rotate(${rotBot})`}>
                  <path d={p.botG} fill={active ? 'var(--cat-blue)' : 'var(--muted)'} fillOpacity={active ? 0.28 : 0.6} stroke={active ? 'var(--cat-blue)' : 'var(--muted-foreground)'} strokeWidth={active ? 2 : 1.2} />
                </g>
              </g>
            );
          })}

          {/* Synchronizer Collar sliding onto active bottom gear */}
          <rect
            x={activeX - 18}
            y="181"
            width="36"
            height="26"
            rx="5"
            fill="var(--cat-green)"
            opacity="0.9"
            stroke="var(--foreground)"
            strokeWidth="1.5"
          />
          <text x={activeX} y="198" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">同步器</text>
          <text x={activeX} y="246" textAnchor="middle" fill="var(--cat-green)" fontSize="11" fontWeight="700">
            ↑ 换挡拨叉把这一对齿轮锁到输出轴
          </text>

          {/* Wheel output */}
          <rect x="526" y="178" width="58" height="32" rx="5" fill="var(--cat-blue)" opacity="0.2" stroke="var(--cat-blue)" strokeWidth="2" />
          <text x="555" y="198" textAnchor="middle" fill="var(--cat-blue)" fontSize="12" fontWeight="700">车轮</text>

          <rect x="24" y="264" width="552" height="28" rx="6" fill="var(--sunken)" stroke="var(--border)" />
          <text x="300" y="282" textAnchor="middle" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            {clutchPressed
              ? '踩下离合踏板：发动机和变速箱彻底脱开，此时拨动挡杆移动绿色同步器才不会「打齿」'
              : '纯机械硬齿轮咬合直传：传动效率高达 96%，但每次换挡必须松油踩离合，动力会短暂中断'}
          </text>
        </g>
      );
    }

    // 5. E-CVT: Clear Power-Split Energy Flow Diagram
    const evOnly = speedKmh < 30;
    return (
      <g>
        {/* Engine Top-Left */}
        <rect
          x="24"
          y="46"
          width="116"
          height="64"
          rx="10"
          fill={evOnly ? 'var(--muted)' : 'color-mix(in oklab, var(--cat-orange) 14%, var(--card))'}
          stroke={evOnly ? 'var(--border)' : 'var(--cat-orange)'}
          strokeWidth="2.5"
        />
        <text x="82" y="74" textAnchor="middle" fill={evOnly ? 'var(--faint-foreground)' : 'var(--cat-orange)'} fontSize="13" fontWeight="700">
          汽油发动机
        </text>
        <text x="82" y="94" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
          {evOnly ? '低速已熄火省油' : '恒定高热效率运转'}
        </text>

        {/* Battery Bottom-Left */}
        <rect x="24" y="168" width="116" height="64" rx="10" fill="color-mix(in oklab, var(--cat-green) 14%, var(--card))" stroke="var(--cat-green)" strokeWidth="2.5" />
        <text x="82" y="196" textAnchor="middle" fill="var(--cat-green)" fontSize="13" fontWeight="700">
          混动电池包
        </text>
        <text x="82" y="216" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
          {evOnly ? '主力纯电供电中' : '削峰填谷回收/补电'}
        </text>

        {/* Flow: Engine -> Planetary Split */}
        <path
          d="M 140 78 H 206 L 242 122"
          fill="none"
          stroke={evOnly ? 'var(--border)' : 'var(--cat-orange)'}
          strokeWidth={evOnly ? 3 : 6}
          strokeDasharray="10 6"
          strokeDashoffset={evOnly ? 0 : flowDash}
        />

        {/* Flow: Battery -> MG2 directly */}
        <path
          d="M 140 202 H 396 L 424 166"
          fill="none"
          stroke="var(--cat-green)"
          strokeWidth={evOnly ? 6 : 4}
          strokeDasharray="10 6"
          strokeDashoffset={flowDash}
        />
        <text x="278" y="219" textAnchor="middle" fill="var(--cat-green)" fontSize="10.5" fontWeight="700">
          电驱通道（随时瞬时补扭） →
        </text>

        {/* Center Planetary Power-Split Hub */}
        <text x="292" y="42" textAnchor="middle" fill="var(--cat-teal)" fontSize="12.5" fontWeight="700">
          行星齿轮功率分流器（无钢带）
        </text>
        <g transform="translate(292, 128)">
          <circle r="54" fill="var(--card)" stroke="var(--cat-teal)" strokeWidth="5" strokeDasharray="8 4" />
          <g transform={`rotate(${evOnly ? 0 : outRot * 0.6})`}>
            {[0, 120, 240].map((a) => {
              const radA = (a * Math.PI) / 180;
              return (
                <g key={a} transform={`translate(${(Math.cos(radA) * 29).toFixed(1)}, ${(Math.sin(radA) * 29).toFixed(1)}) rotate(${-inRot})`}>
                  <path d={planetGear} fill="var(--cat-teal)" fillOpacity="0.28" stroke="var(--cat-teal)" strokeWidth="1.6" />
                </g>
              );
            })}
          </g>
          <g transform={`rotate(${inRot * 0.9})`}>
            <path d={sunGear} fill="var(--cat-purple)" fillOpacity="0.3" stroke="var(--cat-purple)" strokeWidth="1.6" />
          </g>
        </g>

        {/* MG1 Control Motor above/left of hub */}
        <rect x="158" y="130" width="76" height="44" rx="7" fill="color-mix(in oklab, var(--cat-purple) 14%, var(--card))" stroke="var(--cat-purple)" strokeWidth="2" />
        <text x="196" y="150" textAnchor="middle" fill="var(--cat-purple)" fontSize="11" fontWeight="700">MG1 电机</text>
        <text x="196" y="165" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5">发电 + 调速</text>

        {/* Shaft from Planetary -> MG2 -> Wheels */}
        <line
          x1="348"
          y1="128"
          x2="404"
          y2="128"
          stroke={evOnly ? 'var(--border)' : 'var(--cat-orange)'}
          strokeWidth="6"
          strokeDasharray="10 6"
          strokeDashoffset={evOnly ? 0 : flowDash}
        />

        {/* MG2 Traction Motor */}
        <rect x="404" y="94" width="96" height="72" rx="10" fill="color-mix(in oklab, var(--cat-blue) 16%, var(--card))" stroke="var(--cat-blue)" strokeWidth="2.5" />
        <text x="452" y="124" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="700">MG2 主电机</text>
        <text x="452" y="144" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">直连输出轴</text>

        <line x1="500" y1="130" x2="530" y2="130" stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
        <rect x="528" y="114" width="56" height="32" rx="5" fill="var(--cat-blue)" opacity="0.2" stroke="var(--cat-blue)" strokeWidth="2" />
        <text x="556" y="134" textAnchor="middle" fill="var(--cat-blue)" fontSize="12" fontWeight="700">车轮</text>

        <rect x="24" y="264" width="552" height="28" rx="6" fill="var(--sunken)" stroke="var(--border)" />
        <text x="300" y="282" textAnchor="middle" fill={evOnly ? 'var(--cat-green)' : 'var(--cat-teal)'} fontSize="11.5" fontWeight="600">
          {evOnly
            ? `当前 ${speedKmh} km/h：纯电静谧行驶，完全由电池驱动 MG2 电机推车轮（发动机停机 0 油耗）`
            : `当前 ${speedKmh} km/h：发动机经行星排兵分两路，一边直推车轮，一边靠 MG1 无级调节转速，全程零换挡顿挫`}
        </text>
      </g>
    );
  };

  return (
    <LabShell
      title="五大变速箱内部结构直观剖面台"
      instruction={meta.tagline}
      onReset={handleReset}
      compact={compact}
      stage={
        <svg viewBox="0 0 600 304" className="w-full h-auto block" role="img" aria-label={meta.name}>
          <rect x="6" y="6" width="588" height="292" rx="10" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          {renderDiagram()}
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="选择变速箱结构"
            value={gbType}
            onChange={(v) => {
              setGbType(v);
              setClutchPressed(false);
            }}
            options={[
              { value: 'at', label: 'AT 液力自动' },
              { value: 'dct', label: 'DCT 双离合' },
              { value: 'cvt', label: 'CVT 锥轮钢带' },
              { value: 'mt', label: 'MT 手动' },
              { value: 'ecvt', label: 'E-CVT 混动' },
            ]}
          />

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <LabSlider
                label="拖动模拟车速（实时观察内部换挡 / 锥盘夹紧 / 锁止变化）"
                value={speedKmh}
                min={5}
                max={140}
                step={1}
                unit="km/h"
                dotColor="var(--cat-blue)"
                onChange={setSpeedKmh}
              />
            </div>

            {(gbType === 'dct' || gbType === 'at') && (
              <button
                type="button"
                onClick={jumpNextGear}
                className="px-3.5 py-2 rounded-lg bg-primary text-primary-foreground text-[12.5px] font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
              >
                点我升一挡（看换挡瞬间）
              </button>
            )}

            {gbType === 'mt' && (
              <button
                type="button"
                onClick={() => setClutchPressed((v) => !v)}
                className={`px-3.5 py-2 rounded-lg text-[12.5px] font-medium border transition-colors cursor-pointer shrink-0 ${
                  clutchPressed
                    ? 'bg-destructive/15 border-destructive text-foreground'
                    : 'bg-primary text-primary-foreground border-transparent'
                }`}
              >
                {clutchPressed ? '松开离合踏板' : '踩下离合（断开动力）'}
              </button>
            )}
          </div>
        </div>
      }
      metrics={[
        { label: '核心传力机构', value: meta.coreLink, dotColor: 'var(--cat-orange)' },
        { label: '平顺性体验', value: meta.smoothness, dotColor: 'var(--cat-green)' },
        { label: '机械传动效率', value: meta.efficiency, dotColor: 'var(--cat-blue)' },
        { label: '扭矩上限与特点', value: meta.torqueCap, dotColor: 'var(--cat-purple)' },
      ]}
      summary={meta.summary}
    />
  );
};
