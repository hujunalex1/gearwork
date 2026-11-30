import React, { useState } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';

type SuspType = 'torsion' | 'macpherson' | 'double-wishbone' | 'multilink' | 'air';
type FrameType = 'unibody' | 'body-on-frame';

interface SuspMeta {
  name: string;
  tagline: string;
  independent: boolean;
  camberDriftDeg: number;
  crossTalkFactor: number;
  spaceCompact: string;
  cost: string;
  typicalUse: string;
  summary: string;
}

const SUSP_META: Record<SuspType, SuspMeta> = {
  torsion: {
    name: '扭力梁（非独立/半独立）',
    tagline: '左右后轮靠一根粗横梁连在一起：左轮压石头抬高，右轮也会被硬生生扯歪',
    independent: false,
    camberDriftDeg: 6.2,
    crossTalkFactor: 0.56,
    spaceCompact: '极省空间（后备箱宽大）',
    cost: '成本最低、极皮实',
    typicalUse: '入门级家用车后悬架',
    summary:
      '盯着右侧车轮看：左轮被路障顶高时，中间那根粗壮的红色「横向扭力梁」会被翘斜，顺带把本来在平路上的右轮也扯偏角度。优点是不占后备箱和油箱空间、造价低廉。',
  },
  macpherson: {
    name: '麦弗逊独立悬架',
    tagline: '一根粗弹簧减振柱 + 一根下摆臂撑起前轮：省空间便宜，但大跳动时轮胎会略歪',
    independent: true,
    camberDriftDeg: 4.0,
    crossTalkFactor: 0,
    spaceCompact: '极紧凑（横置引擎绝配）',
    cost: '性价比最高',
    typicalUse: '80%+ 家用车前悬架',
    summary:
      '左右轮彻底独立，左轮压坑绝不牵连右轮！但上方缺少一根控制臂，只能靠倾斜的弹簧滑柱当支点，车轮大幅上跳或剧烈过弯时，轮胎外倾角会向外偏移，胎面贴地面积略有缩水。',
  },
  'double-wishbone': {
    name: '双叉臂独立悬架',
    tagline: '上短、下长两根粗壮 A 臂组成平行四边形：哪怕左轮猛抬，轮胎依然笔直死贴地面',
    independent: true,
    camberDriftDeg: -0.6,
    crossTalkFactor: 0,
    spaceCompact: '占横向机舱空间大',
    cost: '成本较高',
    typicalUse: '跑车、运动轿车、高端 SUV 前悬',
    summary:
      '看清左轮内侧的「上短 A 臂」和「下长 A 臂」：两根金属叉臂从上下两个球头死死锁住转向节（羊角），车轮无论压大坑还是急弯侧倾，胎面都能几乎 100% 垂直紧贴地面，抓地力极强。',
  },
  multilink: {
    name: '多连杆独立悬架（四/五连杆）',
    tagline: '用 4–5 根各自带橡胶衬套的独立连杆分工协作：既软得过坑舒服，又硬得过弯不飘',
    independent: true,
    camberDriftDeg: -0.4,
    crossTalkFactor: 0,
    spaceCompact: '零件多、占空间较大',
    cost: '高（研发调校门槛高）',
    typicalUse: '中高端轿车/SUV 后悬（部分前五连杆）',
    summary:
      '把双叉臂进一步拆成 4–5 根空间连杆，每根杆专职管一个方向：纵向杆过滤碎震防刹车点头，横向杆锁死外倾角，控制臂管过弯后轮随动微转，实现豪华车兼顾舒适与操控的高级质感。',
  },
  air: {
    name: '空气悬架 + CDC 电控阻尼',
    tagline: '用可充放气的橡胶空气气囊取代传统钢弹簧：烂路一键升高底盘，高速自动趴低稳省电',
    independent: true,
    camberDriftDeg: -0.5,
    crossTalkFactor: 0,
    spaceCompact: '需配空气压缩机与储气罐',
    cost: '最高（气囊过保更换贵）',
    typicalUse: '旗舰豪华轿车、中高端新能源 SUV',
    summary:
      '拖动下方「空气悬架车身高度」滑块亲手试一试：气泵往波纹空气气囊里充气就能把车身托高躲过烂路磕底，放气则让整车趴低降低风阻、提升高速贴地感，同时 CDC 阀实时调软硬。',
  },
};

function buildSpringSvgPath(xTop: number, yTop: number, xBot: number, yBot: number, coils = 6, width = 11): string {
  const dx = xBot - xTop;
  const dy = yBot - yTop;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: string[] = [`M ${xTop.toFixed(1)} ${yTop.toFixed(1)}`];
  const pad = 0.14;
  for (let i = 0; i <= coils; i++) {
    const t = pad + (i / coils) * (1 - 2 * pad);
    const side = i % 2 === 0 ? 1 : -1;
    const bx = xTop + dx * t + nx * width * side;
    const by = yTop + dy * t + ny * width * side;
    pts.push(`L ${bx.toFixed(1)} ${by.toFixed(1)}`);
  }
  pts.push(`L ${xBot.toFixed(1)} ${yBot.toFixed(1)}`);
  return pts.join(' ');
}

export const ChassisStructuresLab: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [susp, setSusp] = useState<SuspType>('double-wishbone');
  const [frame, setFrame] = useState<FrameType>('unibody');
  const [leftBump, setLeftBump] = useState(32); // 0..42 mm
  const [airHeight, setAirHeight] = useState(0); // -14..+18 mm

  const meta = SUSP_META[susp];
  const liftNorm = leftBump / 42; // 0..1

  const airLift = susp === 'air' ? airHeight : 0;
  const bodyCenterY = 98 - airLift * 0.85;
  const groundY = 258;

  const leftWheelX = 116;
  const rightWheelX = 484;
  const wheelHalfH = 44;

  // Wheel centers
  const leftWheelY = groundY - wheelHalfH - leftBump * 0.95;
  const rightWheelY = groundY - wheelHalfH - leftBump * 0.95 * meta.crossTalkFactor;

  // Visual camber angle (degrees)
  const leftCamberDeg = meta.camberDriftDeg * liftNorm * 2.1;
  const rightCamberDeg = -meta.crossTalkFactor * liftNorm * 8.5;

  const bodyRollDeg =
    liftNorm * (susp === 'torsion' ? 3.8 : susp === 'air' ? 0.8 : frame === 'body-on-frame' ? 2.4 : 1.6);

  // Tire contact fullness %
  const leftGripPct = Math.round(Math.max(62, 100 - Math.abs(leftCamberDeg) * 3.1));
  const rightGripPct = Math.round(Math.max(62, 100 - Math.abs(rightCamberDeg) * 3.4));

  const handleReset = () => {
    setSusp('double-wishbone');
    setFrame('unibody');
    setLeftBump(32);
    setAirHeight(0);
  };

  // Helper to draw a realistic cross-section wheel + brake rotor + knuckle (羊角)
  const renderWheelAssembly = (cx: number, cy: number, camberDeg: number, side: 'left' | 'right', gripPct: number) => {
    const knuckleOffsetX = side === 'left' ? 30 : -30;
    const gripColor = gripPct >= 92 ? 'var(--cat-green)' : gripPct >= 80 ? 'var(--cat-amber)' : 'var(--cat-red)';
    const contactHalfW = 24 * (gripPct / 100);

    return (
      <g>
        <g transform={`translate(${cx}, ${cy}) rotate(${camberDeg.toFixed(1)})`}>
          {/* Tire Rubber Profile */}
          <rect x="-24" y="-44" width="48" height="88" rx="11" fill="var(--foreground)" opacity="0.9" />
          {/* Tire Tread Grooves */}
          <line x1="-11" y1="-40" x2="-11" y2="40" stroke="var(--background)" strokeWidth="1.8" opacity="0.25" />
          <line x1="0" y1="-42" x2="0" y2="42" stroke="var(--background)" strokeWidth="1.8" opacity="0.25" />
          <line x1="11" y1="-40" x2="11" y2="40" stroke="var(--background)" strokeWidth="1.8" opacity="0.25" />
          {/* Rim & Brake Disc inside */}
          <rect x={side === 'left' ? 8 : -20} y="-26" width="12" height="52" rx="3" fill="var(--muted)" stroke="var(--border)" strokeWidth="1.5" />
          <rect x={side === 'left' ? 18 : -24} y="-18" width="6" height="36" rx="2" fill="var(--cat-red)" opacity="0.85" />
          {/* Steering Knuckle / Hub Carrier (羊角) */}
          <rect
            x={side === 'left' ? 24 : -36}
            y="-28"
            width="12"
            height="56"
            rx="3"
            fill="var(--card)"
            stroke="var(--foreground)"
            strokeWidth="2"
          />
          {/* Vertical reference axis dashed line */}
          <line x1="0" y1="-56" x2="0" y2="52" stroke={gripColor} strokeWidth="1.4" strokeDasharray="4 3" opacity="0.7" />
        </g>

        {/* Ground Contact Patch Gauge directly under tire */}
        <line
          x1={cx - contactHalfW}
          y1={cy + wheelHalfH + 5}
          x2={cx + contactHalfW}
          y2={cy + wheelHalfH + 5}
          stroke={gripColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <text x={cx} y={cy + wheelHalfH + 22} textAnchor="middle" fill={gripColor} fontSize="11" fontWeight="700" className="tabular">
          胎面接地 {gripPct}% {Math.abs(camberDeg) > 2.5 ? `(歪斜 ${Math.abs(camberDeg).toFixed(1)}°)` : '(笔直贴地)'}
        </text>
        {/* Knuckle label on left side */}
        {side === 'left' && (
          <text x={cx + knuckleOffsetX + 2} y={cy - 34} textAnchor="middle" fill="var(--faint-foreground)" fontSize="9.5">
            羊角
          </text>
        )}
      </g>
    );
  };

  // Helper to render suspension hardware between body (x=204..396) and knuckles (x=146 / x=454)
  const renderSuspensionLinks = () => {
    const bodyLeftX = 212;
    const bodyRightX = 388;
    const kLeftX = leftWheelX + 30;
    const kRightX = rightWheelX - 30;
    const towerY = bodyCenterY + 6;
    const subframeTopY = bodyCenterY + 34;
    const subframeBotY = bodyCenterY + 66;

    if (susp === 'torsion') {
      return (
        <g>
          {/* Coil Springs */}
          <path d={buildSpringSvgPath(184, bodyCenterY + 40, 178, leftWheelY - 12, 6, 9)} fill="none" stroke="var(--cat-blue)" strokeWidth="3.2" strokeLinejoin="round" />
          <path d={buildSpringSvgPath(416, bodyCenterY + 40, 422, rightWheelY - 12, 6, 9)} fill="none" stroke="var(--cat-blue)" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Thick Red Torsion Crossbeam rigidly tying left & right wheel hubs! */}
          <line x1={kLeftX} y1={leftWheelY} x2={kRightX} y2={rightWheelY} stroke="var(--cat-red)" strokeWidth="10" strokeLinecap="round" />
          <line x1={kLeftX} y1={leftWheelY} x2={kRightX} y2={rightWheelY} stroke="var(--card)" strokeWidth="2" strokeDasharray="10 8" opacity="0.5" />
          <circle cx={kLeftX} cy={leftWheelY} r="6" fill="var(--foreground)" />
          <circle cx={kRightX} cy={rightWheelY} r="6" fill="var(--foreground)" />
          <rect x="226" y={(leftWheelY + rightWheelY) / 2 - 24} width="148" height="22" rx="5" fill="var(--card)" stroke="var(--cat-red)" strokeWidth="1.5" />
          <text x="300" y={(leftWheelY + rightWheelY) / 2 - 9} textAnchor="middle" fill="var(--cat-red)" fontSize="11" fontWeight="700">
            粗壮横向扭力梁（左右互联）
          </text>
        </g>
      );
    }

    if (susp === 'macpherson') {
      return (
        <g>
          {/* Tall Inclined MacPherson Strut (Coil Spring around Hydraulic Damper) */}
          <line x1={bodyLeftX - 18} y1={towerY} x2={kLeftX} y2={leftWheelY - 14} stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
          <path d={buildSpringSvgPath(bodyLeftX - 18, towerY + 4, kLeftX, leftWheelY - 18, 6, 11)} fill="none" stroke="var(--cat-orange)" strokeWidth="3" strokeLinejoin="round" />

          <line x1={bodyRightX + 18} y1={towerY} x2={kRightX} y2={rightWheelY - 14} stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
          <path d={buildSpringSvgPath(bodyRightX + 18, towerY + 4, kRightX, rightWheelY - 18, 6, 11)} fill="none" stroke="var(--cat-orange)" strokeWidth="3" strokeLinejoin="round" />

          {/* Single Lower Control Arm */}
          <line x1={bodyLeftX + 10} y1={subframeBotY} x2={kLeftX} y2={leftWheelY + 20} stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
          <line x1={bodyRightX - 10} y1={subframeBotY} x2={kRightX} y2={rightWheelY + 20} stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
          {/* Ball joints */}
          {[
            [bodyLeftX - 18, towerY],
            [kLeftX, leftWheelY + 20],
            [bodyLeftX + 10, subframeBotY],
            [bodyRightX + 18, towerY],
            [kRightX, rightWheelY + 20],
            [bodyRightX - 10, subframeBotY],
          ].map(([jx, jy], idx) => (
            <circle key={idx} cx={jx} cy={jy} r="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          ))}

          <text x="300" y={subframeBotY + 24} textAnchor="middle" fill="var(--muted-foreground)" fontSize="11" fontWeight="600">
            只有 1 根下摆臂 + 1 根斜支柱 → 省空间便宜，但顶部约束弱于双叉臂
          </text>
        </g>
      );
    }

    if (susp === 'double-wishbone') {
      return (
        <g>
          {/* Coilover Spring+Damper mounted onto Lower Arm */}
          <path d={buildSpringSvgPath(bodyLeftX - 4, towerY + 8, (bodyLeftX + kLeftX) / 2, (subframeBotY + leftWheelY + 18) / 2, 5, 9)} fill="none" stroke="var(--cat-orange)" strokeWidth="2.8" strokeLinejoin="round" />
          <path d={buildSpringSvgPath(bodyRightX + 4, towerY + 8, (bodyRightX + kRightX) / 2, (subframeBotY + rightWheelY + 18) / 2, 5, 9)} fill="none" stroke="var(--cat-orange)" strokeWidth="2.8" strokeLinejoin="round" />

          {/* UPPER Short Wishbone (A-arm) */}
          <line x1={bodyLeftX + 6} y1={subframeTopY} x2={kLeftX} y2={leftWheelY - 22} stroke="var(--cat-teal)" strokeWidth="6" strokeLinecap="round" />
          <line x1={bodyRightX - 6} y1={subframeTopY} x2={kRightX} y2={rightWheelY - 22} stroke="var(--cat-teal)" strokeWidth="6" strokeLinecap="round" />

          {/* LOWER Long Wishbone (A-arm) */}
          <line x1={bodyLeftX + 14} y1={subframeBotY} x2={kLeftX} y2={leftWheelY + 22} stroke="var(--cat-blue)" strokeWidth="7.5" strokeLinecap="round" />
          <line x1={bodyRightX - 14} y1={subframeBotY} x2={kRightX} y2={rightWheelY + 22} stroke="var(--cat-blue)" strokeWidth="7.5" strokeLinecap="round" />

          {/* Ball Joints */}
          {[
            [bodyLeftX + 6, subframeTopY],
            [kLeftX, leftWheelY - 22],
            [bodyLeftX + 14, subframeBotY],
            [kLeftX, leftWheelY + 22],
            [bodyRightX - 6, subframeTopY],
            [kRightX, rightWheelY - 22],
            [bodyRightX - 14, subframeBotY],
            [kRightX, rightWheelY + 22],
          ].map(([jx, jy], idx) => (
            <circle key={idx} cx={jx} cy={jy} r="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          ))}

          <text x="180" y={subframeTopY - 8} textAnchor="middle" fill="var(--cat-teal)" fontSize="10.5" fontWeight="700">上短 A 臂</text>
          <text x="180" y={subframeBotY + 26} textAnchor="middle" fill="var(--cat-blue)" fontSize="10.5" fontWeight="700">下长 A 臂</text>
          <text x="300" y={subframeBotY + 26} textAnchor="middle" fill="var(--cat-green)" fontSize="11" fontWeight="700">
            平行四边形锁死外倾角 → 压大坑胎面依然笔直
          </text>
        </g>
      );
    }

    if (susp === 'multilink') {
      return (
        <g>
          {/* Coil springs */}
          <path d={buildSpringSvgPath(bodyLeftX - 4, towerY + 12, (bodyLeftX + kLeftX) / 2, (subframeBotY + leftWheelY + 16) / 2, 5, 8)} fill="none" stroke="var(--cat-orange)" strokeWidth="2.5" strokeLinejoin="round" />
          <path d={buildSpringSvgPath(bodyRightX + 4, towerY + 12, (bodyRightX + kRightX) / 2, (subframeBotY + rightWheelY + 16) / 2, 5, 8)} fill="none" stroke="var(--cat-orange)" strokeWidth="2.5" strokeLinejoin="round" />

          {/* 4-5 Separate Articulated Links per side */}
          {/* Top Camber Link */}
          <line x1={bodyLeftX + 8} y1={subframeTopY - 2} x2={kLeftX} y2={leftWheelY - 24} stroke="var(--cat-purple)" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={bodyRightX - 8} y1={subframeTopY - 2} x2={kRightX} y2={rightWheelY - 24} stroke="var(--cat-purple)" strokeWidth="4.5" strokeLinecap="round" />
          {/* Mid Toe Control Link */}
          <line x1={bodyLeftX + 2} y1={subframeTopY + 16} x2={kLeftX} y2={leftWheelY - 4} stroke="var(--cat-teal)" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={bodyRightX - 2} y1={subframeTopY + 16} x2={kRightX} y2={rightWheelY - 4} stroke="var(--cat-teal)" strokeWidth="4.5" strokeLinecap="round" />
          {/* Lower Main & Trailing Links */}
          <line x1={bodyLeftX + 12} y1={subframeBotY - 6} x2={kLeftX} y2={leftWheelY + 12} stroke="var(--cat-blue)" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={bodyLeftX + 16} y1={subframeBotY + 4} x2={kLeftX} y2={leftWheelY + 24} stroke="var(--cat-blue)" strokeWidth="5.5" strokeLinecap="round" />
          <line x1={bodyRightX - 12} y1={subframeBotY - 6} x2={kRightX} y2={rightWheelY + 12} stroke="var(--cat-blue)" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={bodyRightX - 16} y1={subframeBotY + 4} x2={kRightX} y2={rightWheelY + 24} stroke="var(--cat-blue)" strokeWidth="5.5" strokeLinecap="round" />

          {[
            [kLeftX, leftWheelY - 24],
            [kLeftX, leftWheelY - 4],
            [kLeftX, leftWheelY + 24],
            [kRightX, rightWheelY - 24],
            [kRightX, rightWheelY - 4],
            [kRightX, rightWheelY + 24],
          ].map(([jx, jy], idx) => (
            <circle key={idx} cx={jx} cy={jy} r="4.2" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.8" />
          ))}

          <text x="300" y={subframeBotY + 26} textAnchor="middle" fill="var(--cat-purple)" fontSize="11" fontWeight="700">
            5 根连杆各管各的（上下跳动 / 过弯侧倾 / 刹车前束互不打架）
          </text>
        </g>
      );
    }

    // Air Suspension + CDC Bellows
    const drawAirBellows = (x: number, yTop: number, yBot: number) => {
      const h = Math.max(36, yBot - yTop);
      const segs = 4;
      const segH = h / segs;
      return (
        <g>
          {Array.from({ length: segs }).map((_, idx) => (
            <rect
              key={idx}
              x={x - 16}
              y={yTop + idx * segH}
              width="32"
              height={segH + 1}
              rx="8"
              fill="color-mix(in oklab, var(--cat-teal) 28%, var(--card))"
              stroke="var(--cat-teal)"
              strokeWidth="2.2"
            />
          ))}
        </g>
      );
    };

    return (
      <g>
        {/* Air compressor & airline */}
        <path d={`M 262 ${bodyCenterY + 26} H 178 V ${towerY + 8} M 338 ${bodyCenterY + 26} H 422 V ${towerY + 8}`} fill="none" stroke="var(--cat-teal)" strokeWidth="2" strokeDasharray="5 3" />
        <rect x="262" y={bodyCenterY + 14} width="76" height="24" rx="5" fill="color-mix(in oklab, var(--cat-teal) 18%, var(--card))" stroke="var(--cat-teal)" strokeWidth="1.8" />
        <text x="300" y={bodyCenterY + 30} textAnchor="middle" fill="var(--cat-teal)" fontSize="10" fontWeight="700">
          气泵 {airHeight > 0 ? '充气升↑' : airHeight < 0 ? '放气降↓' : '恒压稳'}
        </text>

        {/* Left & Right Air Spring Bellows */}
        {drawAirBellows(178, towerY + 8, leftWheelY + 10)}
        {drawAirBellows(422, towerY + 8, rightWheelY + 10)}

        {/* Double Wishbone Links holding the air struts */}
        <line x1={bodyLeftX + 10} y1={subframeBotY} x2={kLeftX} y2={leftWheelY + 22} stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
        <line x1={bodyRightX - 10} y1={subframeBotY} x2={kRightX} y2={rightWheelY + 22} stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
        <line x1={bodyLeftX + 6} y1={subframeTopY + 4} x2={kLeftX} y2={leftWheelY - 20} stroke="var(--cat-teal)" strokeWidth="4.5" strokeLinecap="round" />
        <line x1={bodyRightX - 6} y1={subframeTopY + 4} x2={kRightX} y2={rightWheelY - 20} stroke="var(--cat-teal)" strokeWidth="4.5" strokeLinecap="round" />

        <text x="300" y={subframeBotY + 26} textAnchor="middle" fill="var(--cat-teal)" fontSize="11" fontWeight="700">
          波纹橡胶空气气囊代替钢簧 · 拖动下方滑块可实时升降车身！
        </text>
      </g>
    );
  };

  return (
    <LabShell
      title="底盘大梁与五大悬架结构直观剖面台"
      instruction={meta.tagline}
      onReset={handleReset}
      compact={compact}
      stage={
        <svg viewBox="0 0 600 318" className="w-full h-auto block" role="img" aria-label={meta.name}>
          <rect x="6" y="6" width="588" height="306" rx="10" fill="var(--background)" stroke="var(--border)" />

          {/* Road Surface & Left Obstacle Bump */}
          <path
            d={`M 18 ${groundY} L 72 ${groundY} Q 116 ${groundY - leftBump * 0.95} 160 ${groundY} L 582 ${groundY}`}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth="3"
            opacity="0.55"
          />
          {leftBump > 4 && (
            <path
              d={`M 72 ${groundY} Q 116 ${groundY - leftBump * 0.95} 160 ${groundY} Z`}
              fill="var(--cat-orange)"
              opacity="0.24"
            />
          )}
          <text x="116" y={groundY + 44} textAnchor="middle" fill="var(--cat-orange)" fontSize="11" fontWeight="700">
            {leftBump > 4 ? `左轮压过 ${leftBump} mm 障碍` : '平直柏油路面'}
          </text>
          <text x="484" y={groundY + 44} textAnchor="middle" fill={meta.crossTalkFactor > 0 && leftBump > 6 ? 'var(--cat-red)' : 'var(--cat-green)'} fontSize="11" fontWeight="700">
            {meta.crossTalkFactor > 0 && leftBump > 6 ? '⚠ 右轮被横梁无辜扯歪!' : '✓ 右轮完全独立不受影响'}
          </text>

          {/* Sprung Body & Frame Architecture (Unibody vs Body-on-Frame Ladder) */}
          <g transform={`translate(300, ${bodyCenterY}) rotate(${bodyRollDeg.toFixed(1)})`}>
            {/* Cabin Upper Shell */}
            <path
              d="M -112 24 L -84 -32 L 84 -32 L 112 24 Z"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="2.4"
            />
            {/* Windshield Silhouette */}
            <path d="M -72 -22 L 72 -22 L 90 12 L -90 12 Z" fill="var(--sunken)" stroke="var(--border)" strokeWidth="1.5" />
            <text x="0" y="-1" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="700">
              {frame === 'unibody' ? '承载式笼式车身（壳体直接承重）' : '独立乘员舱上车身'}
            </text>

            {frame === 'unibody' ? (
              <g>
                {/* Integrated Unibody Floor + Subframe */}
                <rect x="-112" y="24" width="224" height="16" rx="3" fill="color-mix(in oklab, var(--cat-blue) 28%, var(--card))" stroke="var(--cat-blue)" strokeWidth="2" />
                <text x="0" y="36" textAnchor="middle" fill="var(--cat-blue)" fontSize="10" fontWeight="700">
                  车身底板 + 轻量化副车架（质心低 · 公路操控优）
                </text>
                <rect x="-86" y="40" width="172" height="28" rx="4" fill="var(--sunken)" stroke="var(--border)" strokeWidth="1.5" />
              </g>
            ) : (
              <g>
                {/* Rubber Isolation Mounts between cabin and ladder frame */}
                <rect x="-82" y="24" width="20" height="8" rx="2" fill="var(--foreground)" opacity="0.85" />
                <rect x="62" y="24" width="20" height="8" rx="2" fill="var(--foreground)" opacity="0.85" />
                <text x="0" y="31" textAnchor="middle" fill="var(--faint-foreground)" fontSize="9">橡胶软垫隔振</text>
                {/* Heavy Ladder Frame Steel Rails */}
                <rect x="-116" y="33" width="232" height="24" rx="4" fill="var(--cat-amber)" opacity="0.92" stroke="var(--foreground)" strokeWidth="2" />
                <rect x="-106" y="38" width="22" height="14" rx="2" fill="var(--background)" opacity="0.5" />
                <rect x="84" y="38" width="22" height="14" rx="2" fill="var(--background)" opacity="0.5" />
                <text x="0" y="49" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="700">
                  非承载式粗壮梯形钢大梁（越野托底/扭转全扛）
                </text>
                <rect x="-84" y="57" width="168" height="14" rx="3" fill="var(--sunken)" stroke="var(--border)" strokeWidth="1.2" />
              </g>
            )}
          </g>

          {/* Suspension Hardware */}
          {renderSuspensionLinks()}

          {/* Left & Right Realistic Wheels + Ground Grip Gauges */}
          {renderWheelAssembly(leftWheelX, leftWheelY, leftCamberDeg, 'left', leftGripPct)}
          {renderWheelAssembly(rightWheelX, rightWheelY, rightCamberDeg, 'right', rightGripPct)}
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="切换悬架结构"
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
            label="切换车架结构"
            value={frame}
            onChange={setFrame}
            options={[
              { value: 'unibody', label: '承载式车身（家用轿车/城市 SUV）' },
              { value: 'body-on-frame', label: '非承载式钢大梁（硬派越野/皮卡）' },
            ]}
          />
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <LabSlider
                label="左轮压过凸起高度"
                value={leftBump}
                min={0}
                max={42}
                step={2}
                unit="mm"
                dotColor="var(--cat-orange)"
                onChange={setLeftBump}
              />
              {susp === 'air' ? (
                <LabSlider
                  label="空气悬架车身高度"
                  value={airHeight}
                  min={-14}
                  max={18}
                  step={2}
                  formatValue={(v) => (v > 0 ? `+${v} mm 升高` : v < 0 ? `${v} mm 趴低` : '标准高度')}
                  dotColor="var(--cat-teal)"
                  onChange={setAirHeight}
                />
              ) : (
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => setLeftBump((v) => (v > 10 ? 0 : 38))}
                    className="w-full px-3 py-2 rounded-lg bg-primary text-primary-foreground text-[12.5px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {leftBump > 10 ? '恢复平路对比' : '一键让左轮压上大凸起'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      }
      metrics={[
        { label: '是否独立悬架', value: meta.independent ? '独立（左右互不干扰）' : '非独立（左右牵连）', dotColor: meta.independent ? 'var(--cat-green)' : 'var(--cat-red)' },
        { label: '左轮胎面接地率', value: `${leftGripPct}%`, sub: `右轮接地 ${rightGripPct}%`, dotColor: leftGripPct >= 90 ? 'var(--cat-green)' : 'var(--cat-orange)' },
        { label: '空间与成本', value: meta.spaceCompact, sub: meta.cost, dotColor: 'var(--cat-blue)' },
        { label: '常见装车位置', value: meta.typicalUse, dotColor: 'var(--cat-purple)' },
      ]}
      summary={meta.summary}
    />
  );
};
