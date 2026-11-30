import React from 'react';
import type { LabId } from '../types';

interface ExplainerVisualsProps {
  slug: LabId;
  progress: number; // 0..1
  cueIndex: number; // 0..3
}

/**
 * 16:9 (640 x 360) first-principles animated explainer stage for each of the 12 lessons.
 * Every scene makes physical forces, flows, and cause-effect visually self-evident.
 */
export const ExplainerVisuals: React.FC<ExplainerVisualsProps> = ({
  slug,
  progress,
  cueIndex,
}) => {
  const pulse = 0.5 + 0.5 * Math.sin(progress * Math.PI * 8);
  const flowOffset = -(progress * 360);

  switch (slug) {
    case 'engine-four-stroke': {
      const crankDeg = progress * 720 * 2;
      const rad = (crankDeg * Math.PI) / 180;
      const cx = 320;
      const cy = 242;
      const r = 34;
      const l = 90;
      const pinX = cx + r * Math.sin(rad);
      const pinY = cy - r * Math.cos(rad);
      const pistonY = cy - r * Math.cos(rad) - Math.sqrt(l * l - (r * Math.sin(rad)) ** 2);
      const cycleDeg = ((crankDeg % 720) + 720) % 720;
      const strokeIdx = Math.floor(cycleDeg / 180);
      const strokeNames = ['1 · 吸气 (像针筒抽水)', '2 · 压缩 (狠狠挤热)', '3 · 爆燃做功 (猛推 ↓)', '4 · 排气 (赶出废气)'];
      const strokeColors = ['var(--cat-blue)', 'var(--cat-amber)', 'var(--cat-orange)', 'var(--cat-gray)'];

      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <rect x="245" y="54" width="150" height="170" rx="6" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.5" />
          <rect x="249" y="58" width="142" height={Math.max(8, pistonY - 58)} fill={strokeColors[strokeIdx]} opacity="0.24" />
          {/* Power stroke force arrow */}
          {strokeIdx === 2 && pistonY > 82 && (
            <g>
              <line x1="320" y1="68" x2="320" y2={pistonY - 12} stroke="var(--cat-orange)" strokeWidth="6" strokeLinecap="round" />
              <polygon points={`310,${pistonY - 16} 330,${pistonY - 16} 320,${pistonY - 4}`} fill="var(--cat-orange)" />
            </g>
          )}
          {/* Valves */}
          <line x1="285" y1="34" x2="285" y2={strokeIdx === 0 ? 70 : 54} stroke="var(--cat-blue)" strokeWidth="4" strokeLinecap="round" />
          <line x1="355" y1="34" x2="355" y2={strokeIdx === 3 ? 70 : 54} stroke="var(--cat-orange)" strokeWidth="4" strokeLinecap="round" />
          {/* Spark */}
          <line x1="320" y1="30" x2="320" y2="56" stroke="var(--foreground)" strokeWidth="3" />
          {cycleDeg > 345 && cycleDeg < 395 && (
            <circle cx="320" cy="64" r={10 + pulse * 6} fill="var(--cat-orange)" opacity="0.88" />
          )}
          {/* Piston & Rod */}
          <rect x="252" y={pistonY} width="136" height="30" rx="4" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
          <line x1={cx} y1={pistonY + 15} x2={pinX} y2={pinY} stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="36" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="4 4" />
          <line x1={cx} y1={cy} x2={pinX} y2={pinY} stroke="var(--cat-orange)" strokeWidth="5" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="6" fill="var(--foreground)" />
          <circle cx={pinX} cy={pinY} r="5" fill="var(--cat-orange)" />
          {/* Left story */}
          <text x="44" y="128" fill="var(--foreground)" fontSize="14" fontWeight="600">转 2 圈 = 做功 1 次</text>
          <text x="44" y="156" fill={strokeColors[strokeIdx]} fontSize="17" fontWeight="700">{strokeNames[strokeIdx]}</text>
          <text x="44" y="182" fill="var(--muted-foreground)" fontSize="12.5">曲柄连杆把上下运动变成旋转</text>
          <g transform="translate(442, 108)">
            {['1 · 吸气', '2 · 压缩', '3 · 做功 ↓', '4 · 排气'].map((s, i) => (
              <g key={s} transform={`translate(0, ${i * 34})`}>
                <rect x="0" y="0" width="126" height="26" rx="6" fill={i === strokeIdx ? strokeColors[i] : 'var(--card)'} opacity={i === strokeIdx ? 0.2 : 1} stroke={i === strokeIdx ? strokeColors[i] : 'var(--border)'} strokeWidth="1.5" />
                <text x="14" y="17" fill="var(--foreground)" fontSize="12.5" fontWeight={i === strokeIdx ? '700' : '400'}>{s}</text>
              </g>
            ))}
          </g>
        </svg>
      );
    }

    case 'turbocharger': {
      const spin = progress * 1440;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <path d="M 60 110 H 190" stroke="var(--cat-orange)" strokeWidth="12" strokeDasharray="10 10" strokeDashoffset={flowOffset} strokeLinecap="round" />
          <path d="M 450 110 H 580" stroke="var(--cat-blue)" strokeWidth="12" strokeDasharray="10 10" strokeDashoffset={flowOffset} strokeLinecap="round" />
          <rect x="445" y="205" width="126" height="62" rx="8" fill="var(--card)" stroke="var(--cat-teal)" strokeWidth="2.2" />
          <text x="508" y="232" textAnchor="middle" fill="var(--cat-teal)" fontSize="13" fontWeight="700">中冷器冲凉</text>
          <text x="508" y="252" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">降温冷缩 → 氧气更密</text>
          <path d="M 450 110 Q 508 110 508 205" fill="none" stroke="var(--cat-red)" strokeWidth="5" strokeDasharray="8 8" strokeDashoffset={flowOffset} />
          <path d="M 445 236 H 240" fill="none" stroke="var(--cat-teal)" strokeWidth="6" strokeDasharray="6 6" strokeDashoffset={flowOffset} />
          <line x1="215" y1="110" x2="425" y2="110" stroke="var(--foreground)" strokeWidth="6" />
          <text x="320" y="94" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12" fontWeight="600">同轴硬连</text>
          <g transform={`translate(215, 110) rotate(${spin})`}>
            <circle r="38" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1="0" y1="0" x2={Math.cos((a * Math.PI) / 180) * 32} y2={Math.sin((a * Math.PI) / 180) * 32} stroke="var(--cat-orange)" strokeWidth="3" />
            ))}
          </g>
          <g transform={`translate(425, 110) rotate(${spin})`}>
            <circle r="38" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1="0" y1="0" x2={Math.cos((a * Math.PI) / 180) * 32} y2={Math.sin((a * Math.PI) / 180) * 32} stroke="var(--cat-blue)" strokeWidth="3" />
            ))}
          </g>
          <text x="215" y="172" textAnchor="middle" fill="var(--cat-orange)" fontSize="13" fontWeight="600">废气吹转风车</text>
          <text x="425" y="172" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="600">鼓风机硬塞空气</text>
        </svg>
      );
    }

    case 'ev-powertrain': {
      const regen = cueIndex === 3;
      const dirOffset = regen ? progress * 360 : -progress * 360;
      const rot = (regen ? -1 : 1) * progress * 900;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <rect x="64" y="114" width="120" height="86" rx="10" fill="var(--card)" stroke="var(--cat-green)" strokeWidth="2.5" />
          <rect x="78" y="132" width="92" height="16" rx="4" fill="var(--cat-green)" opacity="0.35" />
          <text x="124" y="178" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="600">动力电池 DC</text>
          <rect x="256" y="114" width="120" height="86" rx="10" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="2.5" />
          <path d="M 278 152 Q 294 128 310 152 T 342 152" fill="none" stroke="var(--cat-purple)" strokeWidth="2.5" />
          <text x="316" y="178" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="600">逆变器调频</text>
          <g transform="translate(500, 157)">
            <circle r="48" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="3" />
            <g transform={`rotate(${rot})`}>
              <circle r="28" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
              <rect x="-24" y="-8" width="24" height="16" rx="2" fill="var(--cat-orange)" />
              <rect x="0" y="-8" width="24" height="16" rx="2" fill="var(--cat-blue)" />
              <text x="-12" y="4" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">N</text>
              <text x="12" y="4" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">S</text>
            </g>
          </g>
          <text x="500" y="228" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="600">永磁同步电机</text>
          <line x1="184" y1="157" x2="256" y2="157" stroke={regen ? 'var(--cat-teal)' : 'var(--cat-orange)'} strokeWidth="5" strokeDasharray="8 8" strokeDashoffset={dirOffset} />
          <line x1="376" y1="157" x2="452" y2="157" stroke={regen ? 'var(--cat-teal)' : 'var(--cat-blue)'} strokeWidth="5" strokeDasharray="8 8" strokeDashoffset={dirOffset} />
          <text x="320" y="72" textAnchor="middle" fill={regen ? 'var(--cat-teal)' : 'var(--cat-orange)'} fontSize="15" fontWeight="700">
            {regen ? '◀ ◀ 松电门：车轮倒拖电机变身发电机，能量充回电池' : '▶ ▶ 旋转磁场牢牢吸住 N/S 磁铁转子，0 转即满力'}
          </text>
        </svg>
      );
    }

    case 'clutch-flywheel': {
      const gap = cueIndex === 1 ? 26 : cueIndex === 2 ? 7 : 0;
      const spin = progress * 720;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <rect x="200" y="88" width="26" height="164" rx="4" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
          <line x1="120" y1="170" x2="200" y2="170" stroke="var(--foreground)" strokeWidth="10" />
          <g transform={`translate(${gap}, 0)`}>
            <rect x="234" y="102" width="16" height="136" rx="3" fill={cueIndex === 2 ? 'var(--cat-orange)' : 'var(--cat-blue)'} opacity="0.8" stroke="var(--foreground)" strokeWidth="1.5" />
            <line x1="250" y1="170" x2="460" y2="170" stroke="var(--cat-blue)" strokeWidth="8" />
          </g>
          <rect x={262 + gap * 1.4} y="96" width="20" height="148" rx="4" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          <circle cx="155" cy="170" r="24" fill="none" stroke="var(--cat-orange)" strokeWidth="2.5" strokeDasharray="6 6" transform={`rotate(${spin} 155 170)`} />
          <circle cx="420" cy="170" r="24" fill="none" stroke="var(--cat-blue)" strokeWidth="2.5" strokeDasharray="6 6" transform={`rotate(${gap > 20 ? 0 : spin * (cueIndex === 2 ? 0.55 : 1)} 420 170)`} />
          <text x="155" y="284" textAnchor="middle" fill="var(--foreground)" fontSize="13">不停旋转的发动机飞轮</text>
          <text x="420" y="284" textAnchor="middle" fill="var(--cat-blue)" fontSize="13">通往车轮的输入轴</text>
          <text x="320" y="54" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            {cueIndex === 1 ? '踩下踏板：夹子松开，动力瞬间切断' : cueIndex === 2 ? '半联动：轻轻搓着摩擦片，温柔带起车轮' : '松开踏板：夹子死死夹紧，两边一样快'}
          </text>
        </svg>
      );
    }

    case 'gearbox-ratios': {
      const ratio = cueIndex < 2 ? 3 : 1;
      const rot1 = progress * 720;
      const rot2 = -(rot1 / ratio);
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <g transform={`translate(230, 175) rotate(${rot1})`}>
            <circle r="34" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="3" strokeDasharray="10 6" />
            <line x1="0" y1="0" x2="28" y2="0" stroke="var(--cat-orange)" strokeWidth="4" strokeLinecap="round" />
            <circle r="7" fill="var(--cat-orange)" />
          </g>
          <g transform={`translate(358, 175) rotate(${rot2})`}>
            <circle r="92" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="3" strokeDasharray="14 8" />
            <line x1="0" y1="0" x2="82" y2="0" stroke="var(--cat-blue)" strokeWidth="4" strokeLinecap="round" />
            <circle r="9" fill="var(--cat-blue)" />
          </g>
          <text x="230" y="294" textAnchor="middle" fill="var(--cat-orange)" fontSize="13" fontWeight="600">主动小齿轮（猛转 {ratio} 圈）</text>
          <text x="398" y="294" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="600">输出大齿轮（慢转 1 圈 · 推力放大 {ratio}×）</text>
          <text x="320" y="52" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            像骑变速自行车：用高转速换来成倍放大的推力
          </text>
        </svg>
      );
    }

    case 'differential': {
      const turn = cueIndex >= 2;
      const leftSpeed = turn ? 0.6 : 1;
      const rightSpeed = turn ? 1.4 : 1;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <rect x="275" y="106" width="90" height="118" rx="12" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.5" />
          <line x1="140" y1="165" x2="275" y2="165" stroke="var(--cat-blue)" strokeWidth="8" />
          <line x1="365" y1="165" x2="500" y2="165" stroke="var(--cat-orange)" strokeWidth="8" />
          <g transform={`translate(320, 165) rotate(${turn ? progress * 540 : 0})`}>
            <circle r="18" fill="var(--muted)" stroke="var(--cat-purple)" strokeWidth="2.5" />
            <line x1="-14" y1="0" x2="14" y2="0" stroke="var(--cat-purple)" strokeWidth="2.5" />
          </g>
          <g transform={`translate(120, 165) rotate(${progress * 720 * leftSpeed})`}>
            <rect x="-16" y="-44" width="32" height="88" rx="6" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.5" />
            <line x1="-12" y1="0" x2="12" y2="0" stroke="var(--cat-blue)" strokeWidth="3.5" />
          </g>
          <g transform={`translate(520, 165) rotate(${progress * 720 * rightSpeed})`}>
            <rect x="-16" y="-44" width="32" height="88" rx="6" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2.5" />
            <line x1="-12" y1="0" x2="12" y2="0" stroke="var(--cat-orange)" strokeWidth="3.5" />
          </g>
          <text x="120" y="246" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="600">内侧左轮 {(leftSpeed * 100).toFixed(0)}%</text>
          <text x="520" y="246" textAnchor="middle" fill="var(--cat-orange)" fontSize="13" fontWeight="600">外侧右轮 {(rightSpeed * 100).toFixed(0)}%</text>
          <text x="320" y="62" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            {turn ? '转弯像操场跑步：外道长转得快，内道短转得慢' : '走直线时两轮路程相等，中间行星齿轮完全不自转'}
          </text>
        </svg>
      );
    }

    case 'steering-ackermann': {
      const innerDeg = 22 + 10 * Math.sin(progress * Math.PI * 2);
      const outerDeg = innerDeg * 0.7;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <circle cx="515" cy="240" r="195" fill="none" stroke="var(--cat-orange)" strokeWidth="1.5" opacity="0.35" />
          <circle cx="515" cy="240" r="325" fill="none" stroke="var(--cat-blue)" strokeWidth="1.5" opacity="0.35" />
          <rect x="210" y="75" width="140" height="190" rx="14" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
          <line x1="200" y1="240" x2="515" y2="240" stroke="var(--border)" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="205" y1="112" x2="515" y2="240" stroke="var(--cat-blue)" strokeWidth="2" strokeDasharray="6 4" />
          <line x1="355" y1="112" x2="515" y2="240" stroke="var(--cat-orange)" strokeWidth="2" strokeDasharray="6 4" />
          <circle cx="515" cy="240" r="7" fill="var(--cat-green)" />
          <text x="515" y="266" textAnchor="middle" fill="var(--cat-green)" fontSize="13" fontWeight="700">唯一转弯圆心</text>
          <rect x="196" y="218" width="18" height="44" rx="4" fill="var(--foreground)" />
          <rect x="346" y="218" width="18" height="44" rx="4" fill="var(--foreground)" />
          <g transform={`translate(205, 112) rotate(${outerDeg})`}>
            <rect x="-9" y="-22" width="18" height="44" rx="4" fill="var(--cat-blue)" />
          </g>
          <g transform={`translate(355, 112) rotate(${innerDeg})`}>
            <rect x="-9" y="-22" width="18" height="44" rx="4" fill="var(--cat-orange)" />
          </g>
          <text x="320" y="50" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            画同心圆时内圈更急，所以内侧前轮必须比外侧多拐几度
          </text>
        </svg>
      );
    }

    case 'suspension-damper': {
      const bumpX = 540 - progress * 440;
      const dist = Math.abs(bumpX - 320);
      const lift = dist < 45 ? Math.cos((dist / 45) * (Math.PI / 2)) * 28 : 0;
      const bodyY = 105 - lift * 0.35;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <path d={`M 60 265 H ${Math.max(70, bumpX - 45)} Q ${bumpX} ${265 - 42} ${Math.min(570, bumpX + 45)} 265 H 580`} fill="none" stroke="var(--foreground)" strokeWidth="3" />
          <rect x="210" y={bodyY} width="220" height="36" rx="8" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="2.5" />
          <text x="320" y={bodyY + 23} textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="600">车厢（稳住不晃）</text>
          <line x1="295" y1={bodyY + 36} x2="295" y2={235 - lift} stroke="var(--cat-blue)" strokeWidth="5" strokeDasharray="6 6" />
          <line x1="345" y1={bodyY + 36} x2="345" y2={235 - lift} stroke="var(--cat-orange)" strokeWidth="8" />
          <circle cx="320" cy={235 - lift} r="30" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="3" />
          <text x="320" y="60" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            弹簧先吞下减速带冲击，橙色阻尼油筒立刻把弹跳磨成热量
          </text>
        </svg>
      );
    }

    case 'braking-abs': {
      const pulsePhase = Math.sin(progress * Math.PI * 24) > 0;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <circle cx="215" cy="175" r="74" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="3" />
          <circle cx="215" cy="175" r="48" fill="var(--card)" stroke={cueIndex >= 2 ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth="6" />
          <rect x="260" y="138" width="38" height="74" rx="8" fill={pulsePhase ? 'var(--cat-red)' : 'var(--cat-teal)'} opacity="0.9" />
          <polyline points="350,240 415,115 475,134 565,166" fill="none" stroke="var(--cat-blue)" strokeWidth="3" />
          <circle cx={415 + (pulsePhase ? 7 : -7)} cy="117" r="7" fill="var(--cat-teal)" />
          <text x="415" y="100" textAnchor="middle" fill="var(--cat-green)" fontSize="12" fontWeight="700">18% 抓地山峰</text>
          <text x="555" y="188" textAnchor="end" fill="var(--cat-red)" fontSize="11.5">100% 抱死变滑</text>
          <text x="320" y="50" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            ABS 每秒十余次「夹→松」点刹：把轮胎留在抓地山峰顶且能拐弯
          </text>
        </svg>
      );
    }

    case 'drivetrain-layout': {
      const weightShift = Math.sin(progress * Math.PI * 2) * 14;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <rect x="130" y="120" width="380" height="88" rx="22" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.5" />
          <circle cx="205" cy="218" r={26 - weightShift * 0.5} fill="var(--cat-blue)" opacity="0.25" stroke="var(--cat-blue)" strokeWidth="2.5" />
          <circle cx="435" cy="218" r={26 + weightShift * 0.5} fill="var(--cat-orange)" opacity="0.25" stroke="var(--cat-orange)" strokeWidth="2.5" />
          <circle cx={320 + weightShift * 2} cy="164" r="10" fill="var(--cat-purple)" />
          <text x="320" y="64" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            刹车压前轮 · 加速压后轮 —— 谁被压得越紧，谁的抓地力越强
          </text>
        </svg>
      );
    }

    case 'body-crash-safety': {
      const impact = Math.min(1, progress * 1.4);
      const crush = impact * 46;
      const bw = Math.max(24, 88 - crush);
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <rect x="120" y="92" width="24" height="175" fill="var(--foreground)" opacity="0.8" />
          <g transform="translate(144, 132)">
            <rect x="0" y="18" width={bw} height="74" rx="6" fill="var(--cat-blue)" opacity="0.24" stroke="var(--cat-blue)" strokeWidth="2.5" />
            <path d={`M 4 55 L ${bw * 0.25} 30 L ${bw * 0.5} 78 L ${bw * 0.75} 30 L ${bw - 4} 55`} fill="none" stroke="var(--cat-blue)" strokeWidth="2.5" />
            <g transform={`translate(${bw}, 0)`}>
              <rect x="0" y="4" width="175" height="96" rx="10" fill="var(--cat-orange)" opacity="0.18" stroke="var(--cat-orange)" strokeWidth="3" />
              <text x="88" y="57" textAnchor="middle" fill="var(--foreground)" fontSize="13.5" fontWeight="700">硬钢安全笼不变形</text>
            </g>
          </g>
          <text x="320" y="62" textAnchor="middle" fill="var(--foreground)" fontSize="15" fontWeight="700">
            像空手接鸡蛋顺势收手：车头折弯拉长缓冲时间，削平 70% 冲击力
          </text>
        </svg>
      );
    }

    case 'engine-architectures': {
      const p1 = Math.sin(progress * Math.PI * 10);
      const rotorDeg = progress * 360;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          {/* Step 0: Inline L4 vs L6 */}
          {cueIndex === 0 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                直列排成一纵队：L4 便宜省空间 · L6 天生零震动但很长
              </text>
              <rect x="76" y="72" width="488" height="222" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              {[0, 1, 2, 3].map((i) => {
                const cx = 185 + i * 90;
                const py = 152 + (i === 0 || i === 3 ? p1 : -p1) * 24;
                const fire = i === Math.floor((progress * 16) % 4);
                return (
                  <g key={i}>
                    <rect x={cx - 26} y="102" width="52" height="104" rx="4" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2.2" />
                    {fire && <rect x={cx - 23} y="105" width="46" height={Math.max(10, py - 105)} fill="var(--cat-orange)" opacity="0.5" />}
                    <line x1={cx} y1={py + 12} x2={cx} y2="244" stroke="var(--muted-foreground)" strokeWidth="6" />
                    <rect x={cx - 22} y={py} width="44" height="22" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
                    <circle cx={cx} cy="244" r="8" fill={fire ? 'var(--cat-orange)' : 'var(--cat-blue)'} />
                    <text x={cx} y="92" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12" fontWeight="700">#{i + 1} 缸</text>
                  </g>
                );
              })}
              <line x1="128" y1="244" x2="512" y2="244" stroke="var(--foreground)" strokeWidth="6" opacity="0.4" />
              <text x="320" y="280" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="600">
                只有 1 套气缸盖，造价低、横置轻松塞进前驱车头
              </text>
            </g>
          )}
          {/* Step 1: V6 */}
          {cueIndex === 1 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                V 型结构（60° V6）：把 6 缸折成左右两排，长度瞬间砍半！
              </text>
              <rect x="76" y="72" width="488" height="222" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              <g transform="translate(320, 232)">
                <g transform="rotate(-30)">
                  <rect x="-32" y="-142" width="64" height="88" rx="6" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2.5" />
                  <rect x="-26" y={-106 + p1 * 18} width="52" height="26" rx="4" fill="var(--cat-blue)" opacity="0.3" stroke="var(--cat-blue)" strokeWidth="2" />
                  <line x1="0" y1={-92 + p1 * 18} x2="0" y2="0" stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
                </g>
                <g transform="rotate(30)">
                  <rect x="-32" y="-142" width="64" height="88" rx="6" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2.5" />
                  <rect x="-26" y={-106 - p1 * 18} width="52" height="26" rx="4" fill="var(--cat-orange)" opacity="0.3" stroke="var(--cat-orange)" strokeWidth="2" />
                  <line x1="0" y1={-92 - p1 * 18} x2="0" y2="0" stroke="var(--cat-orange)" strokeWidth="7" strokeLinecap="round" />
                </g>
                <circle r="22" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.5" />
                <circle r="8" fill="var(--cat-orange)" />
              </g>
              <text x="320" y="108" textAnchor="middle" fill="var(--cat-teal)" fontSize="13.5" fontWeight="700">← 60° V 夹角 →</text>
              <text x="320" y="280" textAnchor="middle" fill="var(--muted-foreground)" fontSize="13" fontWeight="600">
                共用一根短曲轴：能塞进大排量多缸，但需要两套缸盖成本更高
              </text>
            </g>
          )}
          {/* Step 2: Boxer H4 */}
          {cueIndex === 2 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                水平对置（Boxer）：180° 平躺，左右「对拳」互抵震动 + 贴地超低重心
              </text>
              <rect x="76" y="72" width="488" height="222" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              <rect x="118" y="138" width="132" height="68" rx="6" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2.5" />
              <rect x="390" y="138" width="132" height="68" rx="6" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2.5" />
              <line x1={182 - p1 * 24} y1="172" x2="320" y2="172" stroke="var(--cat-blue)" strokeWidth="7" />
              <line x1={458 + p1 * 24} y1="172" x2="320" y2="172" stroke="var(--cat-orange)" strokeWidth="7" />
              <rect x={166 - p1 * 24} y="144" width="30" height="56" rx="4" fill="var(--cat-blue)" opacity="0.3" stroke="var(--cat-blue)" strokeWidth="2.2" />
              <rect x={444 + p1 * 24} y="144" width="30" height="56" rx="4" fill="var(--cat-orange)" opacity="0.3" stroke="var(--cat-orange)" strokeWidth="2.2" />
              <circle cx="320" cy="172" r="24" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2.5" />
              <text x="320" y="116" textAnchor="middle" fill="var(--cat-green)" fontSize="13.5" fontWeight="700">
                ◄── 左右同步往复 · 惯性力直接抵消 = 0 ──►
              </text>
              <line x1="100" y1="234" x2="540" y2="234" stroke="var(--cat-purple)" strokeWidth="2.2" strokeDasharray="6 4" />
              <text x="320" y="264" textAnchor="middle" fill="var(--cat-purple)" fontSize="13" fontWeight="700">
                极低重心线：整台引擎像张饼贴在底盘上，保时捷/斯巴鲁过弯更稳
              </text>
            </g>
          )}
          {/* Step 3: Wankel Rotary */}
          {cueIndex >= 3 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                三角转子发动机（Wankel）：扔掉往复活塞，一块三角铁纯旋转做功！
              </text>
              <rect x="76" y="72" width="488" height="222" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              <g transform="translate(320, 178)">
                <ellipse cx="0" cy="0" rx="108" ry="80" fill="var(--background)" stroke="var(--foreground)" strokeWidth="3" />
                <g transform={`rotate(${rotorDeg})`}>
                  <path d="M 0,-64 Q 56,-14 57,34 Q 0,58 -57,34 Q -56,-14 0,-64 Z" fill="var(--cat-teal)" opacity="0.28" stroke="var(--foreground)" strokeWidth="2.5" />
                  <circle cx="0" cy="-64" r="5" fill="var(--cat-red)" />
                  <circle cx="57" cy="34" r="5" fill="var(--cat-red)" />
                  <circle cx="-57" cy="34" r="5" fill="var(--cat-red)" />
                </g>
                <circle r="12" fill="var(--cat-orange)" />
              </g>
              <text x="150" y="170" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="700">进气 / 排气口</text>
              <text x="492" y="170" textAnchor="middle" fill="var(--cat-orange)" fontSize="13" fontWeight="700">双火花塞点火</text>
              <text x="320" y="280" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12.5" fontWeight="600">
                体积极小、轻松 8500+ 高转 · 但 3 个红点密封片受力大易磨损
              </text>
            </g>
          )}
        </svg>
      );
    }

    case 'transmission-types': {
      const ratioT = 0.5 + 0.5 * Math.sin(progress * Math.PI * 4);
      const beltR1 = 22 + ratioT * 34;
      const beltR2 = 56 - ratioT * 34;
      const activeK1 = Math.floor(progress * 8) % 2 === 0;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          {/* Step 0: AT Liquid Fan + Planetary */}
          {cueIndex === 0 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                AT 液力自动：两台泡在油里的风扇温柔起步 + 行星齿轮切换挡位
              </text>
              <rect x="64" y="72" width="512" height="226" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              {/* Torque converter */}
              <rect x="108" y="102" width="204" height="154" rx="26" fill="var(--cat-amber)" opacity="0.14" stroke="var(--cat-amber)" strokeWidth="2.5" />
              <ellipse cx="154" cy="179" rx="22" ry="50" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="3" />
              <ellipse cx="266" cy="179" rx="22" ry="50" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="3" />
              <path d="M 180 144 Q 210 128 240 144" fill="none" stroke="var(--cat-amber)" strokeWidth="5" strokeDasharray="10 7" strokeDashoffset={flowOffset} />
              <path d="M 240 214 Q 210 230 180 214" fill="none" stroke="var(--cat-amber)" strokeWidth="5" strokeDasharray="10 7" strokeDashoffset={flowOffset} />
              <text x="210" y="184" textAnchor="middle" fill="var(--cat-amber)" fontSize="12.5" fontWeight="700">油液冲动对面 →</text>
              <text x="210" y="276" textAnchor="middle" fill="var(--cat-amber)" fontSize="12" fontWeight="700">① 液力变矩器（堵车极平顺）</text>
              {/* Shaft + Planetary */}
              <line x1="312" y1="179" x2="386" y2="179" stroke="var(--foreground)" strokeWidth="6" />
              <g transform="translate(454, 179)">
                <circle r="64" fill="var(--background)" stroke="var(--cat-purple)" strokeWidth="5" strokeDasharray="10 5" />
                {[0, 120, 240].map((a) => {
                  const radA = ((a + progress * 360) * Math.PI) / 180;
                  return <circle key={a} cx={Math.cos(radA) * 36} cy={Math.sin(radA) * 36} r="16" fill="var(--cat-blue)" opacity="0.3" stroke="var(--cat-blue)" strokeWidth="2.5" />;
                })}
                <circle r="18" fill="var(--cat-orange)" opacity="0.8" />
              </g>
              <text x="454" y="276" textAnchor="middle" fill="var(--cat-purple)" fontSize="12" fontWeight="700">② 行星齿轮组（切 6–10 挡）</text>
            </g>
          )}
          {/* Step 1: CVT */}
          {cueIndex === 1 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                CVT 无级变速：靠锥轮连续变大变小拉动钢带，全程零换挡顿挫
              </text>
              <rect x="64" y="72" width="512" height="226" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              <line x1="210" y1={176 - beltR1} x2="430" y2={176 - beltR2} stroke="var(--cat-teal)" strokeWidth="7" strokeDasharray="12 7" strokeDashoffset={flowOffset} />
              <line x1="210" y1={176 + beltR1} x2="430" y2={176 + beltR2} stroke="var(--cat-teal)" strokeWidth="7" strokeDasharray="12 7" strokeDashoffset={-flowOffset} />
              <circle cx="210" cy="176" r="62" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5 5" />
              <circle cx="210" cy="176" r={beltR1} fill="var(--cat-orange)" opacity="0.22" stroke="var(--cat-orange)" strokeWidth="4" />
              <circle cx="430" cy="176" r="62" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="5 5" />
              <circle cx="430" cy="176" r={beltR2} fill="var(--cat-blue)" opacity="0.22" stroke="var(--cat-blue)" strokeWidth="4" />
              <text x="210" y="264" textAnchor="middle" fill="var(--cat-orange)" fontSize="13" fontWeight="700">主动锥轮（液压夹紧变大）</text>
              <text x="430" y="264" textAnchor="middle" fill="var(--cat-blue)" fontSize="13" fontWeight="700">从动锥轮（同步松开变小）</text>
            </g>
          )}
          {/* Step 2: DCT */}
          {cueIndex === 2 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                DCT 双离合：奇偶两条轴接力换挡，下一挡早已提前咬好待命！
              </text>
              <rect x="64" y="72" width="512" height="226" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              {/* K1 upper */}
              <line x1="140" y1="140" x2="496" y2="140" stroke={activeK1 ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth={activeK1 ? 7 : 3} strokeDasharray="12 7" strokeDashoffset={activeK1 ? flowOffset : 0} />
              <rect x="132" y="114" width="56" height="52" rx="8" fill={activeK1 ? 'var(--cat-orange)' : 'var(--muted)'} />
              <text x="160" y="145" textAnchor="middle" fill={activeK1 ? '#fff' : 'var(--muted-foreground)'} fontSize="14" fontWeight="700">K1</text>
              <rect x="260" y="114" width="160" height="52" rx="8" fill="var(--background)" stroke={activeK1 ? 'var(--cat-orange)' : 'var(--cat-green)'} strokeWidth="2.5" strokeDasharray={activeK1 ? undefined : '6 4'} />
              <text x="340" y="145" textAnchor="middle" fill="var(--foreground)" fontSize="13.5" fontWeight="700">
                奇数轴 (1·3·5) {activeK1 ? '发力中' : '预挂待命'}
              </text>
              {/* K2 lower */}
              <line x1="140" y1="224" x2="496" y2="224" stroke={!activeK1 ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth={!activeK1 ? 7 : 3} strokeDasharray="12 7" strokeDashoffset={!activeK1 ? flowOffset : 0} />
              <rect x="132" y="198" width="56" height="52" rx="8" fill={!activeK1 ? 'var(--cat-blue)' : 'var(--muted)'} />
              <text x="160" y="229" textAnchor="middle" fill={!activeK1 ? '#fff' : 'var(--muted-foreground)'} fontSize="14" fontWeight="700">K2</text>
              <rect x="260" y="198" width="160" height="52" rx="8" fill="var(--background)" stroke={!activeK1 ? 'var(--cat-blue)' : 'var(--cat-green)'} strokeWidth="2.5" strokeDasharray={!activeK1 ? undefined : '6 4'} />
              <text x="340" y="229" textAnchor="middle" fill="var(--foreground)" fontSize="13.5" fontWeight="700">
                偶数轴 (2·4·6) {!activeK1 ? '发力中' : '预挂待命'}
              </text>
              <text x="320" y="280" textAnchor="middle" fill="var(--cat-green)" fontSize="12.5" fontWeight="700">
                K1 松开瞬间 K2 咬紧 → 0.1 秒完成换挡，效率直逼手动挡
              </text>
            </g>
          )}
          {/* Step 3: E-CVT */}
          {cueIndex >= 3 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                E-CVT / 混动架构：内部压根没有钢带，靠双电机 + 行星排无缝调速
              </text>
              <rect x="64" y="72" width="512" height="226" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              <rect x="104" y="106" width="116" height="54" rx="8" fill="var(--cat-orange)" opacity="0.16" stroke="var(--cat-orange)" strokeWidth="2.5" />
              <text x="162" y="138" textAnchor="middle" fill="var(--cat-orange)" fontSize="13.5" fontWeight="700">汽油发动机</text>
              <rect x="104" y="200" width="116" height="54" rx="8" fill="var(--cat-green)" opacity="0.16" stroke="var(--cat-green)" strokeWidth="2.5" />
              <text x="162" y="232" textAnchor="middle" fill="var(--cat-green)" fontSize="13.5" fontWeight="700">混动电池包</text>
              <line x1="220" y1="133" x2="296" y2="170" stroke="var(--cat-orange)" strokeWidth="5" strokeDasharray="10 6" strokeDashoffset={flowOffset} />
              <line x1="220" y1="227" x2="432" y2="206" stroke="var(--cat-green)" strokeWidth="5" strokeDasharray="10 6" strokeDashoffset={flowOffset} />
              <circle cx="332" cy="176" r="42" fill="var(--background)" stroke="var(--cat-teal)" strokeWidth="4" strokeDasharray="8 4" />
              <text x="332" y="181" textAnchor="middle" fill="var(--cat-teal)" fontSize="12.5" fontWeight="700">行星分流</text>
              <line x1="374" y1="176" x2="430" y2="176" stroke="var(--cat-blue)" strokeWidth="6" strokeDasharray="10 6" strokeDashoffset={flowOffset} />
              <rect x="430" y="142" width="116" height="70" rx="10" fill="var(--cat-blue)" opacity="0.16" stroke="var(--cat-blue)" strokeWidth="2.5" />
              <text x="488" y="174" textAnchor="middle" fill="var(--cat-blue)" fontSize="13.5" fontWeight="700">MG2 驱动电机</text>
              <text x="488" y="196" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">低速纯电 / 高速协同</text>
            </g>
          )}
        </svg>
      );
    }

    case 'chassis-structures': {
      const bump = Math.max(0, Math.sin(progress * Math.PI * 4)) * 28;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          {/* Step 0: Unibody vs Body-on-Frame */}
          {cueIndex === 0 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                底盘骨架两大阵营：承载式车身（公路轻稳） vs 非承载式钢大梁（硬派越野）
              </text>
              <rect x="48" y="76" width="256" height="222" rx="12" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.2" />
              <text x="176" y="106" textAnchor="middle" fill="var(--cat-blue)" fontSize="14" fontWeight="700">承载式车身 (Unibody)</text>
              <path d="M 92 204 L 116 144 L 236 144 L 260 204 Z" fill="var(--cat-blue)" opacity="0.16" stroke="var(--cat-blue)" strokeWidth="3" />
              <circle cx="122" cy="212" r="20" fill="var(--foreground)" />
              <circle cx="230" cy="212" r="20" fill="var(--foreground)" />
              <text x="176" y="260" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12">整车壳体承重 · 重心低、省油操控好</text>
              <text x="176" y="280" textAnchor="middle" fill="var(--faint-foreground)" fontSize="11">家用轿车 / 城市 SUV / 跑车</text>

              <rect x="336" y="76" width="256" height="222" rx="12" fill="var(--card)" stroke="var(--cat-amber)" strokeWidth="2.2" />
              <text x="464" y="106" textAnchor="middle" fill="var(--cat-amber)" fontSize="14" fontWeight="700">非承载式大梁 (Body-on-Frame)</text>
              <path d="M 380 184 L 404 134 L 524 134 L 548 184 Z" fill="var(--sunken)" stroke="var(--foreground)" strokeWidth="2.2" />
              <rect x="372" y="192" width="184" height="16" rx="4" fill="var(--cat-amber)" stroke="var(--foreground)" strokeWidth="2" />
              <circle cx="410" cy="216" r="20" fill="var(--foreground)" />
              <circle cx="518" cy="216" r="20" fill="var(--foreground)" />
              <text x="464" y="260" textAnchor="middle" fill="var(--cat-amber)" fontSize="12" fontWeight="600">底部独立粗钢大梁扛越野托底与扭转</text>
              <text x="464" y="280" textAnchor="middle" fill="var(--faint-foreground)" fontSize="11">硬派越野车 / 皮卡 / 商用货车</text>
            </g>
          )}
          {/* Step 1: Torsion Beam */}
          {cueIndex === 1 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                扭力梁（半独立）：左右轮被一根粗横梁连死，压坑互相牵扯但极省空间
              </text>
              <rect x="64" y="74" width="512" height="224" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              <line x1="176" y1={194 - bump} x2="464" y2={194 - bump * 0.55} stroke="var(--cat-red)" strokeWidth="12" strokeLinecap="round" />
              <g transform={`translate(152, ${194 - bump}) rotate(${(bump * 0.35).toFixed(1)})`}>
                <rect x="-22" y="-44" width="44" height="88" rx="9" fill="var(--foreground)" />
              </g>
              <g transform={`translate(488, ${194 - bump * 0.55}) rotate(${(-bump * 0.25).toFixed(1)})`}>
                <rect x="-22" y="-44" width="44" height="88" rx="9" fill="var(--foreground)" />
              </g>
              <text x="320" y="142" textAnchor="middle" fill="var(--cat-red)" fontSize="14" fontWeight="700">
                ← 粗壮红色扭力横梁：左轮顶起，右轮也被扯歪 →
              </text>
              <text x="320" y="276" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12.5">
                优点：便宜耐用、后备箱地板平整宽大（常见于入门车后悬）
              </text>
            </g>
          )}
          {/* Step 2 & 3: Double Wishbone / Multilink / Air */}
          {cueIndex >= 2 && (
            <g>
              <text x="320" y="44" textAnchor="middle" fill="var(--foreground)" fontSize="16" fontWeight="700">
                {cueIndex === 2
                  ? '双叉臂独立悬架：上短下长两根 A 臂锁死轮胎角度，压坑依然笔直贴地'
                  : '多连杆 + 空气悬架：多根连杆分工精调，波纹气囊随时升降底盘'}
              </text>
              <rect x="64" y="74" width="512" height="224" rx="12" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
              {/* Center body */}
              <rect x="242" y="120" width="156" height="84" rx="8" fill="var(--sunken)" stroke="var(--cat-blue)" strokeWidth="2.5" />
              <text x="320" y="166" textAnchor="middle" fill="var(--foreground)" fontSize="13.5" fontWeight="700">副车架 / 车身</text>
              {/* Left Double Wishbone (lifting with bump, wheel stays vertical!) */}
              <line x1="242" y1="142" x2="176" y2={166 - bump} stroke="var(--cat-teal)" strokeWidth="6" strokeLinecap="round" />
              <line x1="242" y1="186" x2="176" y2={212 - bump} stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
              {/* Right Double Wishbone (totally undisturbed!) */}
              <line x1="398" y1="142" x2="464" y2="166" stroke="var(--cat-teal)" strokeWidth="6" strokeLinecap="round" />
              <line x1="398" y1="186" x2="464" y2="212" stroke="var(--cat-blue)" strokeWidth="7" strokeLinecap="round" />
              {/* Wheels stay perfectly vertical */}
              <rect x="130" y={145 - bump} width="44" height="88" rx="9" fill="var(--foreground)" />
              <rect x="466" y="145" width="44" height="88" rx="9" fill="var(--foreground)" />
              <line x1="126" y1={239 - bump} x2="178" y2={239 - bump} stroke="var(--cat-green)" strokeWidth="6" strokeLinecap="round" />
              <line x1="462" y1="239" x2="514" y2="239" stroke="var(--cat-green)" strokeWidth="6" strokeLinecap="round" />
              <text x="320" y="276" textAnchor="middle" fill="var(--cat-green)" fontSize="13" fontWeight="700">
                左轮压障上下跳动时，右轮纹丝不动，且左轮胎面始终 100% 垂直贴地！
              </text>
            </g>
          )}
        </svg>
      );
    }

    case 'can-bus-ecu': {
      const tx = 140 + ((progress * 520) % 360);
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <line x1="100" y1="158" x2="540" y2="158" stroke="var(--cat-blue)" strokeWidth="3.5" />
          <line x1="100" y1="178" x2="540" y2="178" stroke="var(--cat-orange)" strokeWidth="3.5" />
          {['发动机 ECU', 'ABS/ESP', '组合仪表', '车身 BCM'].map((name, i) => {
            const x = 135 + i * 125;
            return (
              <g key={name}>
                <line x1={x} y1="108" x2={x} y2="158" stroke="var(--border)" strokeWidth="2" />
                <rect x={x - 46} y="68" width="92" height="40" rx="8" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.8" />
                <text x={x} y="93" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="600">{name}</text>
              </g>
            );
          })}
          <rect x={tx - 28} y="150" width="56" height="36" rx="6" fill="var(--card)" stroke="var(--cat-green)" strokeWidth="2.5" />
          <text x={tx} y="172" textAnchor="middle" fill="var(--cat-green)" fontSize="11.5" fontWeight="700">0x080</text>
          <text x="320" y="254" textAnchor="middle" fill="var(--foreground)" fontSize="14.5" fontWeight="700">
            两根线拧麻花相减消噪音 · 急刹车 ID 最小永远插队第一
          </text>
        </svg>
      );
    }
  }
};
