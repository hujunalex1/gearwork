import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

type EngineArch = 'l4' | 'l6' | 'v6' | 'h4' | 'wankel';

interface ArchSpec {
  name: string;
  tagline: string;
  firingInterval: string;
  balanceLabel: string;
  cgHeightLabel: string;
  bayHint: string;
  typicalCars: string;
  summary: string;
}

const ARCH_SPECS: Record<EngineArch, ArchSpec> = {
  l4: {
    name: '直列四缸 (L4)',
    tagline: '4 只气缸排成一纵队：结构简单便宜，横着塞进前驱车头最省空间',
    firingInterval: '每 180° 点火一次 (1-3-4-2)',
    balanceLabel: '良好（存在上下二阶微振）',
    cgHeightLabel: '中等',
    bayHint: '横置极省空间，家用前驱车首选',
    typicalCars: '主流 1.5T / 2.0T 家用轿车与 SUV',
    summary:
      '直列四缸只需一套气缸盖和凸轮轴，制造成本最低、维修方便；1/4 缸同上同下、2/3 缸反相抵消一阶震动，但高速时存在垂直方向二阶惯性力，中高端 2.0T 常配双平衡轴抹平抖动。',
  },
  l6: {
    name: '直列六缸 (L6)',
    tagline: '6 只气缸一字排开：一二阶振动在物理上天然归零，但机身极长只能纵置',
    firingInterval: '每 120° 点火一次 (1-5-3-6-2-4)',
    balanceLabel: '天花板（一二阶惯性力天然全平衡）',
    cgHeightLabel: '偏高',
    bayHint: '机身太长，必须长车头纵置布置',
    typicalCars: '宝马 3.0T、奔驰直六、重卡引擎',
    summary:
      '相当于两台镜像对称的三缸机背靠背接在一起，一阶力、二阶力与力偶全部自然抵消，且曲轴每转 120° 就有气缸爆燃，动力丝滑绵密。唯一短板是太长，普通紧凑前驱车根本塞不下。',
  },
  v6: {
    name: 'V 型六缸 (60° V6)',
    tagline: '把 6 只气缸劈成左右两排呈 60° 夹角共用短曲轴，长度比 L4 还短',
    firingInterval: '每 120° 均匀点火',
    balanceLabel: '优秀（紧凑短粗、需平衡重）',
    cgHeightLabel: '中偏低',
    bayHint: '短而略宽，横置纵置都能装下',
    typicalCars: '中大型轿车、硬派越野、性能车',
    summary:
      '观察左侧精确连杆剖面：左右两排活塞各自沿 ±30° 斜缸筒往复运动，连杆共同铰接在底部曲轴上。它用比直列四缸还短的长度塞进了 6 个气缸，代价是需要两套缸盖和排气歧管，成本更高。',
  },
  h4: {
    name: '水平对置四缸 (H4 Boxer)',
    tagline: '气缸 180° 平躺，左右活塞像拳击手对拳抵消震动，整机重心贴近地面',
    firingInterval: '每 180° 点火一次',
    balanceLabel: '极佳（左右对称往复直接抵消）',
    cgHeightLabel: '极低（贴近底盘）',
    bayHint: '低矮扁宽，把车头重心死死压低',
    typicalCars: '保时捷 718 / 911、斯巴鲁全系',
    summary:
      '左右两侧活塞同时向外、同时向内运动，水平往复惯性力当场互相抵消；整台发动机平铺在车底，重心高度远低于直列机，过弯侧倾更小。缺点是横向太宽，拆换火花塞和修渗油工时更贵。',
  },
  wankel: {
    name: '三角转子发动机 (Wankel)',
    tagline: '彻底扔掉上下撞击的活塞，靠三角转子在双弧缸体内纯旋转连续做功',
    firingInterval: '输出轴每 360° 做功 1 次（三倍于活塞）',
    balanceLabel: '极顺（纯旋转零往复惯性）',
    cgHeightLabel: '极低',
    bayHint: '体积极小，车头空出大片位置',
    typicalCars: '马自达 RX-7 / RX-8、轻量增程器',
    summary:
      '一块弧边三角形转子绕偏心轴旋转，把缸内切分成 3 个随转子移动的独立腔室，同时执行吸气、压缩、爆燃和排气。体积极小、极易拉上 8000+ 高转，但三个顶点密封片磨损快且油耗偏高。',
  },
};

export const EngineArchitecturesLab: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [arch, setArch] = useState<EngineArch>('v6');
  const [rpm, setRpm] = useState(1600);
  const [paused, setPaused] = useState(false);
  const [angleDeg, setAngleDeg] = useState(40);
  const angleRef = useRef(40);

  useRafLoop(
    (dt) => {
      const degPerSec = 70 + (rpm / 6000) * 240;
      angleRef.current = (angleRef.current + degPerSec * dt) % 720;
      setAngleDeg(angleRef.current);
    },
    !paused
  );

  const spec = ARCH_SPECS[arch];
  const rad = (angleDeg * Math.PI) / 180;

  const handleReset = () => {
    setArch('v6');
    setRpm(1600);
    setPaused(false);
  };

  // Exact slider-crank helper along a vertical axis (returns piston wrist Y given crank center, radius r, rod l, angle)
  const solvePistonDist = (thetaRad: number, r: number, l: number) => {
    const sinT = Math.sin(thetaRad);
    const cosT = Math.cos(thetaRad);
    return r * cosT + Math.sqrt(Math.max(1, l * l - r * r * sinT * sinT));
  };

  // Left main cutaway (x: 16..396, y: 16..288)
  const renderCutaway = () => {
    if (arch === 'l4' || arch === 'l6') {
      const count = arch === 'l4' ? 4 : 6;
      const phases = arch === 'l4' ? [0, 180, 180, 0] : [0, 240, 120, 120, 240, 0];
      const firingOffsets = arch === 'l4' ? [0, 540, 180, 360] : [0, 480, 240, 600, 120, 360];
      const spacing = arch === 'l4' ? 76 : 54;
      const startX = 206 - ((count - 1) * spacing) / 2;
      const cylW = arch === 'l4' ? 50 : 38;
      const crankY = 228;
      const r = 18;
      const l = 68;
      // Subtle visual vertical bounce for L4 secondary vibration
      const blockShakeY = arch === 'l4' ? Math.cos(rad * 2) * 2.5 : 0;

      return (
        <g transform={`translate(0, ${blockShakeY.toFixed(2)})`}>
          {/* Engine Block Header & Camshaft Cover */}
          <rect
            x={startX - cylW / 2 - 12}
            y="62"
            width={(count - 1) * spacing + cylW + 24}
            height="108"
            rx="8"
            fill="var(--sunken)"
            stroke="var(--border)"
            strokeWidth="1.5"
          />
          <text x="206" y="48" textAnchor="middle" fill={arch === 'l6' ? 'var(--cat-green)' : 'var(--cat-amber)'} fontSize="12" fontWeight="700">
            {arch === 'l4' ? '↕ 注意整体微幅上下二阶抖动（高配靠双平衡轴抵消）' : '✓ 6 缸 120° 对称接力 · 一二阶震动天然归零，丝滑静止'}
          </text>

          {/* Crankshaft main axis */}
          <line
            x1={startX - 30}
            y1={crankY}
            x2={startX + (count - 1) * spacing + 30}
            y2={crankY}
            stroke="var(--foreground)"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.35"
          />

          {phases.map((ph, idx) => {
            const cx = startX + idx * spacing;
            const cRad = ((angleDeg + ph) * Math.PI) / 180;
            const pinY = crankY - r * Math.cos(cRad);
            const pinDepth = Math.sin(cRad); // front/back depth cue
            const dist = solvePistonDist(cRad, r, l);
            const wristY = crankY - dist;
            const cylTop = 76;
            const cycleDeg = (((angleDeg - firingOffsets[idx]) % 720) + 720) % 720;
            const isFiring = cycleDeg >= 0 && cycleDeg < 135;

            return (
              <g key={idx}>
                {/* Cylinder bore */}
                <rect x={cx - cylW / 2} y={cylTop} width={cylW} height="90" rx="3" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
                {/* Spark plug */}
                <line x1={cx} y1={cylTop - 10} x2={cx} y2={cylTop + 4} stroke="var(--foreground)" strokeWidth="3" />
                {/* Combustion flash */}
                {isFiring && (
                  <g>
                    <rect x={cx - cylW / 2 + 2} y={cylTop + 2} width={cylW - 4} height={Math.max(8, wristY - 12 - cylTop)} fill="var(--cat-orange)" opacity="0.48" />
                    <circle cx={cx} cy={cylTop + 10} r="6" fill="var(--cat-orange)" />
                  </g>
                )}
                {/* Connecting Rod */}
                <line x1={cx} y1={wristY} x2={cx} y2={pinY} stroke="var(--muted-foreground)" strokeWidth="5.5" strokeLinecap="round" />
                {/* Piston body with rings */}
                <rect x={cx - cylW / 2 + 3} y={wristY - 14} width={cylW - 6} height="22" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.8" />
                <line x1={cx - cylW / 2 + 5} y1={wristY - 9} x2={cx + cylW / 2 - 5} y2={wristY - 9} stroke="var(--foreground)" strokeWidth="1.2" opacity="0.6" />
                <circle cx={cx} cy={wristY} r="3" fill="var(--foreground)" />
                {/* Crank throw web & pin */}
                <line x1={cx} y1={crankY} x2={cx} y2={pinY} stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" opacity={0.6 + pinDepth * 0.25} />
                <circle cx={cx} cy={pinY} r="5.5" fill={isFiring ? 'var(--cat-orange)' : 'var(--cat-blue)'} stroke="var(--card)" strokeWidth="1.5" />
                <text x={cx} y={cylTop - 14} textAnchor="middle" fill={isFiring ? 'var(--cat-orange)' : 'var(--faint-foreground)'} fontSize="10.5" fontWeight="700" className="tabular">
                  {idx + 1}缸{isFiring ? '💥' : ''}
                </text>
              </g>
            );
          })}

          <text x="206" y="274" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11.5">
            {arch === 'l4'
              ? '1/4 缸同上同下、2/3 缸同上同下 · 1-3-4-2 依次爆燃'
              : '6 缸对称配对 · 任何瞬间都有气缸在爆燃推曲轴'}
          </text>
        </g>
      );
    }

    if (arch === 'v6') {
      const cx = 206;
      const cy = 216;
      const r = 24;
      const l = 86;
      const pinX = cx + r * Math.sin(rad);
      const pinY = cy - r * Math.cos(rad);

      // Exact geometry for two banks angled at -30° (left) and +30° (right) sharing the SAME crank pin!
      const computeBank = (bankDeg: number, firePhase: number) => {
        const bRad = (bankDeg * Math.PI) / 180;
        const ux = Math.sin(bRad);
        const uy = -Math.cos(bRad);
        // Project crank pin onto bank unit vector (u) and perpendicular (v)
        const dx = pinX - cx;
        const dy = pinY - cy;
        const along = dx * ux + dy * uy;
        const perp = -dx * uy + dy * ux;
        const s = along + Math.sqrt(Math.max(1, l * l - perp * perp));
        const px = cx + s * ux;
        const py = cy + s * uy;
        const cycle = (((angleDeg - firePhase) % 720) + 720) % 720;
        return { bankDeg, ux, uy, s, px, py, firing: cycle >= 0 && cycle < 150 };
      };

      const leftB = computeBank(-30, 0);
      const rightB = computeBank(30, 360);

      return (
        <g>
          {/* V angle indicator */}
          <path d="M 164 82 Q 206 64 248 82" fill="none" stroke="var(--cat-teal)" strokeWidth="2" strokeDasharray="5 3" />
          <text x="206" y="64" textAnchor="middle" fill="var(--cat-teal)" fontSize="13" fontWeight="700">
            60° V 型夹角（双排共用 1 根短曲轴）
          </text>

          {[
            { b: leftB, label: '左排 3 缸', color: 'var(--cat-blue)' },
            { b: rightB, label: '右排 3 缸', color: 'var(--cat-orange)' },
          ].map(({ b, label, color }) => (
            <g key={label}>
              {/* Cylinder Wall aligned along bankDeg */}
              <g transform={`translate(${cx}, ${cy}) rotate(${b.bankDeg})`}>
                <rect x="-28" y="-142" width="56" height="86" rx="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.4" />
                {/* Spark plug */}
                <line x1="0" y1="-156" x2="0" y2="-138" stroke="var(--foreground)" strokeWidth="3.5" />
                {/* Combustion flame */}
                {b.firing && (
                  <g>
                    <rect x="-25" y="-139" width="50" height={Math.max(8, 139 - b.s - 14)} fill="var(--cat-orange)" opacity="0.48" />
                    <circle cx="0" cy="-130" r="8" fill="var(--cat-orange)" />
                  </g>
                )}
                {/* Piston inside angled bore */}
                <rect x="-24" y={-b.s - 14} width="48" height="24" rx="4" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
                <line x1="-22" y1={-b.s - 8} x2="22" y2={-b.s - 8} stroke="var(--foreground)" strokeWidth="1.3" opacity="0.5" />
                <text x="0" y="-164" textAnchor="middle" fill={color} fontSize="12" fontWeight="700">
                  {label}
                </text>
              </g>
              {/* EXACT Connecting Rod from Piston Pin (px, py) to Shared Crank Pin (pinX, pinY)! */}
              <line x1={b.px} y1={b.py} x2={pinX} y2={pinY} stroke={color} strokeWidth="6.5" strokeLinecap="round" opacity="0.9" />
              <circle cx={b.px} cy={b.py} r="4.5" fill="var(--foreground)" />
            </g>
          ))}

          {/* Crankcase & Shared Rotating Crank Pin */}
          <circle cx={cx} cy={cy} r="32" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.2" opacity="0.85" />
          <circle cx={cx} cy={cy} r="24" fill="none" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1={cx} y1={cy} x2={pinX} y2={pinY} stroke="var(--cat-orange)" strokeWidth="7" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="6" fill="var(--foreground)" />
          <circle cx={pinX} cy={pinY} r="6" fill="var(--cat-orange)" stroke="var(--card)" strokeWidth="1.5" />

          <text x="206" y="274" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11.5">
            两排连杆真实铰接在底部曲轴上 · 机身短粗但需要两套缸盖
          </text>
        </g>
      );
    }

    if (arch === 'h4') {
      const cx = 206;
      const cy = 158;
      const r = 20;
      const l = 74;
      // Boxer has two crankpins 180° apart so left & right pistons move symmetrically outward & inward simultaneously!
      const pinLX = cx - r * Math.cos(rad);
      const pinLY = cy - r * Math.sin(rad);
      const pinRX = cx + r * Math.cos(rad);
      const pinRY = cy + r * Math.sin(rad);

      const symDist = solvePistonDist(rad, r, l); // exact horizontal distance from center
      const pLX = cx - symDist;
      const pRX = cx + symDist;
      const leftFiring = angleDeg < 160;
      const rightFiring = angleDeg >= 360 && angleDeg < 520;
      const movingOut = Math.sin(rad) < 0;

      return (
        <g>
          {/* Force cancellation banner */}
          <rect x="64" y="42" width="284" height="30" rx="7" fill="color-mix(in oklab, var(--cat-green) 14%, var(--card))" stroke="var(--cat-green)" strokeWidth="1.8" />
          <text x="206" y="61" textAnchor="middle" fill="var(--cat-green)" fontSize="12" fontWeight="700">
            {movingOut ? '◄── 左活塞外冲   |   右活塞外冲 ──►  惯性抵消 = 0' : '──► 左活塞内收   |   右活塞内收 ◄──  惯性抵消 = 0'}
          </text>

          {/* Left Horizontal Cylinder */}
          <rect x="44" y={cy - 30} width="106" height="60" rx="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.4" />
          <line x1="30" y1={cy} x2="48" y2={cy} stroke="var(--foreground)" strokeWidth="3.5" />
          {leftFiring && (
            <g>
              <rect x="47" y={cy - 27} width={Math.max(8, pLX - 14 - 47)} height="54" fill="var(--cat-orange)" opacity="0.48" />
              <circle cx="54" cy={cy} r="8" fill="var(--cat-orange)" />
            </g>
          )}

          {/* Right Horizontal Cylinder */}
          <rect x="262" y={cy - 30} width="106" height="60" rx="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.4" />
          <line x1="364" y1={cy} x2="382" y2={cy} stroke="var(--foreground)" strokeWidth="3.5" />
          {rightFiring && (
            <g>
              <rect x={pRX + 14} y={cy - 27} width={Math.max(8, 365 - (pRX + 14))} height="54" fill="var(--cat-orange)" opacity="0.48" />
              <circle cx="358" cy={cy} r="8" fill="var(--cat-orange)" />
            </g>
          )}

          {/* Connecting Rods */}
          <line x1={pLX} y1={cy} x2={pinLX} y2={pinLY} stroke="var(--cat-blue)" strokeWidth="6.5" strokeLinecap="round" />
          <line x1={pRX} y1={cy} x2={pinRX} y2={pinRY} stroke="var(--cat-orange)" strokeWidth="6.5" strokeLinecap="round" />

          {/* Pistons */}
          <rect x={pLX - 14} y={cy - 26} width="26" height="52" rx="4" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
          <rect x={pRX - 12} y={cy - 26} width="26" height="52" rx="4" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
          <circle cx={pLX} cy={cy} r="4.5" fill="var(--foreground)" />
          <circle cx={pRX} cy={cy} r="4.5" fill="var(--foreground)" />

          {/* Crankshaft Center with Dual Opposed Crankpins */}
          <circle cx={cx} cy={cy} r="28" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.2" />
          <line x1={pinLX} y1={pinLY} x2={pinRX} y2={pinRY} stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" />
          <circle cx={pinLX} cy={pinLY} r="5.5" fill="var(--cat-blue)" />
          <circle cx={pinRX} cy={pinRY} r="5.5" fill="var(--cat-orange)" />
          <circle cx={cx} cy={cy} r="5" fill="var(--foreground)" />

          {/* Ultra-Low Center of Gravity Ground Reference */}
          <line x1="28" y1="216" x2="384" y2="216" stroke="var(--cat-purple)" strokeWidth="2" strokeDasharray="6 4" />
          <text x="206" y="236" textAnchor="middle" fill="var(--cat-purple)" fontSize="12" fontWeight="700">
            ▼ 整机像一张饼贴在车底：全系最低重心，弯道侧倾极小 ▼
          </text>
          <text x="206" y="274" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11.5">
            左右两只火花塞紧贴车体两侧纵梁，因此换火花塞比直列机费工得多
          </text>
        </g>
      );
    }

    // Wankel Rotary Engine (Large, crystal-clear 3-chamber visualization)
    const cx = 206;
    const cy = 152;
    const eccRad = rad;
    const rotorDeg = angleDeg / 3;
    const rx = cx + Math.cos(eccRad) * 11;
    const ry = cy + Math.sin(eccRad) * 11;

    const housingPts: string[] = [];
    for (let i = 0; i <= 90; i++) {
      const t = (i / 90) * Math.PI * 2;
      const x = cx + 82 * Math.cos(t) + 11 * Math.cos(3 * t);
      const y = cy + 64 * Math.sin(t) + 11 * Math.sin(3 * t);
      housingPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const housingPath = `${housingPts.join(' ')} Z`;
    const sparkPulse = 0.5 + 0.5 * Math.sin(rad * 2);

    return (
      <g>
        {/* Colored zone backdrops inside housing for instant comprehension */}
        <path d={housingPath} fill="var(--card)" stroke="var(--foreground)" strokeWidth="3.2" />
        {/* Intake zone (top-left blue glow) */}
        <ellipse cx="144" cy="120" rx="22" ry="18" fill="var(--cat-blue)" opacity="0.22" />
        {/* Combustion zone (right orange flash) */}
        <ellipse cx="272" cy="152" rx="18" ry="28" fill="var(--cat-orange)" opacity={0.18 + sparkPulse * 0.35} />
        {/* Exhaust zone (bottom-left gray) */}
        <ellipse cx="144" cy="184" rx="22" ry="18" fill="var(--cat-gray)" opacity="0.2" />

        {/* Ports & Spark Plugs */}
        <rect x="82" y="108" width="38" height="16" rx="4" fill="var(--cat-blue)" opacity="0.25" stroke="var(--cat-blue)" strokeWidth="1.8" />
        <text x="64" y="120" textAnchor="end" fill="var(--cat-blue)" fontSize="11.5" fontWeight="700">进气</text>

        <rect x="82" y="178" width="38" height="16" rx="4" fill="var(--cat-gray)" opacity="0.25" stroke="var(--cat-gray)" strokeWidth="1.8" />
        <text x="64" y="190" textAnchor="end" fill="var(--muted-foreground)" fontSize="11.5" fontWeight="700">排气</text>

        <line x1="296" y1="138" x2="318" y2="138" stroke="var(--cat-orange)" strokeWidth="4" strokeLinecap="round" />
        <line x1="296" y1="166" x2="318" y2="166" stroke="var(--cat-orange)" strokeWidth="4" strokeLinecap="round" />
        <text x="324" y="148" fill="var(--cat-orange)" fontSize="11.5" fontWeight="700">双火花塞</text>
        <text x="324" y="164" fill="var(--cat-orange)" fontSize="10.5">爆燃做功区</text>

        {/* Rotating Reuleaux Triangle Rotor */}
        <g transform={`translate(${rx.toFixed(1)}, ${ry.toFixed(1)}) rotate(${rotorDeg.toFixed(1)})`}>
          <path
            d="M 0,-56 Q 48,-14 49,28 Q 0,50 -49,28 Q -48,-14 0,-56 Z"
            fill="color-mix(in oklab, var(--cat-teal) 26%, var(--muted))"
            stroke="var(--foreground)"
            strokeWidth="2.5"
          />
          {/* 3 Apex Seals (Red dots) */}
          <circle cx="0" cy="-56" r="4.5" fill="var(--cat-red)" />
          <circle cx="49" cy="28" r="4.5" fill="var(--cat-red)" />
          <circle cx="-49" cy="28" r="4.5" fill="var(--cat-red)" />
          {/* Internal gear ring */}
          <circle cx="0" cy="0" r="21" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2.5" strokeDasharray="5 3" />
          <line x1="0" y1="0" x2="0" y2="-32" stroke="var(--foreground)" strokeWidth="2" opacity="0.45" />
        </g>

        {/* Stationary Center Eccentric Shaft */}
        <circle cx={cx} cy={cy} r="9" fill="var(--foreground)" />
        <circle cx={rx} cy={ry} r="4.5" fill="var(--cat-orange)" />

        <text x="206" y="54" textAnchor="middle" fill="var(--cat-teal)" fontSize="12.5" fontWeight="700">
          一块三角转子同时切出 3 个腔室：一边吸气、一边压缩、一边点火！
        </text>
        <text x="206" y="254" textAnchor="middle" fill="var(--cat-red)" fontSize="11" fontWeight="700">
          ● 3 个红色顶点就是「径向密封片」：贴着缸壁高速摩擦，易磨损
        </text>
        <text x="206" y="274" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">
          无活塞往复撞击 → 轻松 8500+ 转 · 体积只有同马力活塞机的一半
        </text>
      </g>
    );
  };

  // Right Panel: Top-Down Car Engine Bay Packaging Diagram (Instant spatial intuition!)
  const renderEngineBay = () => {
    // Engine footprint block inside car nose (center x = 496, y = 148)
    const cx = 496;
    const cy = 150;
    const blockShapes: Record<EngineArch, { w: number; h: number; label: string; orient: string; color: string }> = {
      l4: { w: 72, h: 36, label: '横置 L4', orient: '轻松横摆，省出座舱', color: 'var(--cat-blue)' },
      l6: { w: 36, h: 112, label: '纵置 L6', orient: '太长！只能塞长车头', color: 'var(--cat-green)' },
      v6: { w: 66, h: 58, label: 'V 型 V6', orient: '短粗紧凑，横纵皆可', color: 'var(--cat-orange)' },
      h4: { w: 96, h: 46, label: '平铺 H4', orient: '扁宽贴底，两侧顶纵梁', color: 'var(--cat-purple)' },
      wankel: { w: 40, h: 38, label: '迷你转子', orient: '巴掌大，可退至前轴后', color: 'var(--cat-teal)' },
    };
    const b = blockShapes[arch];

    return (
      <g>
        <text x={cx} y="34" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="700">
          车头机舱俯视图
        </text>
        <text x={cx} y="50" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
          看它塞进车头有多占地方
        </text>

        {/* Car Front Nose Outline */}
        <path
          d="M 426 232 L 426 112 Q 426 76 496 76 Q 566 76 566 112 L 566 232"
          fill="var(--sunken)"
          stroke="var(--foreground)"
          strokeWidth="2"
          opacity="0.7"
        />
        {/* Windshield line */}
        <path d="M 432 222 Q 496 208 560 222" fill="none" stroke="var(--border)" strokeWidth="3" />
        <text x={cx} y="236" textAnchor="middle" fill="var(--faint-foreground)" fontSize="9.5">前风挡 / 驾驶舱</text>

        {/* Left & Right Front Wheels */}
        <rect x="412" y="114" width="16" height="46" rx="4" fill="var(--foreground)" opacity="0.82" />
        <rect x="564" y="114" width="16" height="46" rx="4" fill="var(--foreground)" opacity="0.82" />
        {/* Front Axle Dashed Line */}
        <line x1="428" y1="137" x2="564" y2="137" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* Engine Footprint Block */}
        <rect
          x={cx - b.w / 2}
          y={cy - b.h / 2}
          width={b.w}
          height={b.h}
          rx="6"
          fill={`color-mix(in oklab, ${b.color} 26%, var(--card))`}
          stroke={b.color}
          strokeWidth="2.5"
        />
        <text x={cx} y={cy + 4} textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="700">
          {b.label}
        </text>

        <text x={cx} y="262" textAnchor="middle" fill={b.color} fontSize="11" fontWeight="700">
          {b.orient}
        </text>
        <text x={cx} y="278" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
          重心：{spec.cgHeightLabel}
        </text>
      </g>
    );
  };

  return (
    <LabShell
      title="不同发动机结构剖面与机舱布置台"
      instruction={spec.tagline}
      onReset={handleReset}
      compact={compact}
      stage={
        <svg viewBox="0 0 600 300" className="w-full h-auto block" role="img" aria-label={spec.name}>
          <rect x="6" y="6" width="396" height="288" rx="10" fill="var(--background)" stroke="var(--border)" />
          <text x="20" y="28" fill="var(--foreground)" fontSize="13" fontWeight="700">
            {spec.name}
          </text>
          {renderCutaway()}

          <rect x="410" y="6" width="184" height="288" rx="10" fill="var(--background)" stroke="var(--border)" />
          {renderEngineBay()}
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="切换发动机结构"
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
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <LabSlider
                label="演示转速（调慢可清晰看清连杆与点火顺序）"
                value={rpm}
                min={600}
                max={6000}
                step={200}
                unit="RPM"
                dotColor="var(--cat-orange)"
                onChange={setRpm}
              />
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="px-3.5 py-2 rounded-lg border bg-card hover:bg-muted text-[12.5px] font-medium text-foreground transition-colors cursor-pointer shrink-0"
            >
              {paused ? '继续运转' : '暂停细看结构'}
            </button>
          </div>
        </div>
      }
      metrics={[
        { label: '点火间隔 / 顺序', value: spec.firingInterval, dotColor: 'var(--cat-orange)' },
        { label: '平顺与平衡性', value: spec.balanceLabel, dotColor: 'var(--cat-green)' },
        { label: '机舱布置特点', value: spec.bayHint, dotColor: 'var(--cat-blue)' },
        { label: '常见代表车型', value: spec.typicalCars, dotColor: 'var(--cat-purple)' },
      ]}
      summary={spec.summary}
    />
  );
};
