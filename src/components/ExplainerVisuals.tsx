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
      const p1 = Math.sin(progress * Math.PI * 8) * 16;
      const rotorDeg = progress * 360;
      const cards = [
        { x: 56, title: '直列 L4 / L6', sub: '省钱紧凑 / L6全平衡', active: cueIndex === 0 },
        { x: 196, title: 'V 型 V6 / V8', sub: '两排短粗 / 塞进大排量', active: cueIndex === 1 },
        { x: 336, title: '水平对置 H4', sub: '左右对拳 / 极低重心', active: cueIndex === 2 },
        { x: 476, title: '转子发动机', sub: '纯旋转无活塞 / 极小高转', active: cueIndex === 3 },
      ];
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <text x="320" y="48" textAnchor="middle" fill="var(--foreground)" fontSize="15.5" fontWeight="700">
            气缸怎么摆，直接决定发动机长短、重心与抖不抖
          </text>
          {cards.map((c, idx) => (
            <g key={c.title} transform={`translate(${c.x}, 78)`}>
              <rect
                x="0"
                y="0"
                width="116"
                height="210"
                rx="10"
                fill="var(--card)"
                stroke={c.active ? 'var(--cat-orange)' : 'var(--border)'}
                strokeWidth={c.active ? 2.8 : 1.5}
              />
              {idx === 0 && (
                <g transform="translate(58, 76)">
                  {[-26, -9, 9, 26].map((ox, i) => (
                    <rect key={i} x={ox - 6} y={-22 + (i === 0 || i === 3 ? p1 : -p1) * 0.5} width="12" height="18" rx="2" fill="var(--cat-blue)" opacity="0.85" />
                  ))}
                  <line x1="-36" y1="24" x2="36" y2="24" stroke="var(--foreground)" strokeWidth="3.5" />
                </g>
              )}
              {idx === 1 && (
                <g transform="translate(58, 92)">
                  <rect x="-28" y={-46 + p1 * 0.4} width="16" height="24" rx="3" transform="rotate(-30 -20 -34)" fill="var(--cat-blue)" opacity="0.85" />
                  <rect x="12" y={-46 - p1 * 0.4} width="16" height="24" rx="3" transform="rotate(30 20 -34)" fill="var(--cat-orange)" opacity="0.85" />
                  <circle cx="0" cy="8" r="10" fill="var(--foreground)" opacity="0.8" />
                </g>
              )}
              {idx === 2 && (
                <g transform="translate(58, 86)">
                  <rect x={-42 - p1 * 0.45} y="-12" width="18" height="24" rx="3" fill="var(--cat-blue)" opacity="0.85" />
                  <rect x={24 + p1 * 0.45} y="-12" width="18" height="24" rx="3" fill="var(--cat-orange)" opacity="0.85" />
                  <circle cx="0" cy="0" r="8" fill="var(--foreground)" />
                </g>
              )}
              {idx === 3 && (
                <g transform="translate(58, 86)">
                  <ellipse cx="0" cy="0" rx="36" ry="28" fill="none" stroke="var(--foreground)" strokeWidth="2" />
                  <g transform={`rotate(${rotorDeg})`}>
                    <path d="M 0,-22 Q 19,-4 20,12 Q 0,20 -20,12 Q -19,-4 0,-22 Z" fill="var(--cat-teal)" opacity="0.7" stroke="var(--foreground)" strokeWidth="1.5" />
                  </g>
                </g>
              )}
              <text x="58" y="160" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="700">{c.title}</text>
              <text x="58" y="182" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">{c.sub}</text>
            </g>
          ))}
        </svg>
      );
    }

    case 'transmission-types': {
      const beltR1 = 18 + Math.sin(progress * Math.PI * 2) * 8;
      const beltR2 = 36 - Math.sin(progress * Math.PI * 2) * 8;
      const activeK1 = Math.floor(progress * 6) % 2 === 0;
      const cols = [
        { x: 46, title: 'AT 液力自动', sub: '油液变矩 + 行星排', active: cueIndex === 0 },
        { x: 238, title: 'CVT 钢带无级', sub: '锥轮变径零顿挫', active: cueIndex === 1 },
        { x: 430, title: 'DCT 双离合 / 混动', sub: '双轴预挂 / 电机调速', active: cueIndex >= 2 },
      ];
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <text x="320" y="48" textAnchor="middle" fill="var(--foreground)" fontSize="15.5" fontWeight="700">
            五大变速箱核心差别：怎么把发动机转速柔顺又高效地接给车轮
          </text>
          {cols.map((c, idx) => (
            <g key={c.title} transform={`translate(${c.x}, 78)`}>
              <rect
                x="0"
                y="0"
                width="164"
                height="214"
                rx="10"
                fill="var(--card)"
                stroke={c.active ? 'var(--cat-blue)' : 'var(--border)'}
                strokeWidth={c.active ? 2.8 : 1.5}
              />
              {idx === 0 && (
                <g transform="translate(82, 86)">
                  <rect x="-56" y="-34" width="52" height="68" rx="14" fill="var(--cat-amber)" opacity="0.22" stroke="var(--cat-amber)" strokeWidth="2" />
                  <circle cx="32" cy="0" r="28" fill="none" stroke="var(--cat-purple)" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="32" cy="0" r="10" fill="var(--cat-orange)" />
                  <line x1="-4" y1="0" x2="22" y2="0" stroke="var(--foreground)" strokeWidth="3.5" />
                </g>
              )}
              {idx === 1 && (
                <g transform="translate(82, 86)">
                  <line x1="-38" y1={-beltR1} x2="38" y2={-beltR2} stroke="var(--cat-teal)" strokeWidth="4" strokeDasharray="7 5" strokeDashoffset={flowOffset} />
                  <line x1="-38" y1={beltR1} x2="38" y2={beltR2} stroke="var(--cat-teal)" strokeWidth="4" strokeDasharray="7 5" strokeDashoffset={-flowOffset} />
                  <circle cx="-38" cy="0" r={beltR1} fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="3" />
                  <circle cx="38" cy="0" r={beltR2} fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="3" />
                </g>
              )}
              {idx === 2 && (
                <g transform="translate(82, 86)">
                  <line x1="-52" y1="-22" x2="52" y2="-22" stroke={activeK1 ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth={activeK1 ? 5 : 2} strokeDasharray="8 5" strokeDashoffset={flowOffset} />
                  <line x1="-52" y1="22" x2="52" y2="22" stroke={!activeK1 ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth={!activeK1 ? 5 : 2} strokeDasharray="8 5" strokeDashoffset={flowOffset} />
                  <rect x="-46" y="-34" width="24" height="24" rx="4" fill={activeK1 ? 'var(--cat-orange)' : 'var(--muted)'} />
                  <rect x="-46" y="10" width="24" height="24" rx="4" fill={!activeK1 ? 'var(--cat-blue)' : 'var(--muted)'} />
                  <text x="-34" y="-18" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">K1</text>
                  <text x="-34" y="26" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">K2</text>
                </g>
              )}
              <text x="82" y="164" textAnchor="middle" fill="var(--foreground)" fontSize="13.5" fontWeight="700">{c.title}</text>
              <text x="82" y="186" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">{c.sub}</text>
            </g>
          ))}
        </svg>
      );
    }

    case 'chassis-structures': {
      const bump = Math.sin(progress * Math.PI * 4) * 16;
      return (
        <svg viewBox="0 0 640 360" className="w-full h-full">
          <text x="320" y="46" textAnchor="middle" fill="var(--foreground)" fontSize="15.5" fontWeight="700">
            车架定筋骨（承载式 vs 大梁），悬架定贴地与舒适度
          </text>
          {/* Left: Torsion Beam (coupled) */}
          <g transform="translate(56, 82)">
            <rect x="0" y="0" width="248" height="214" rx="10" fill="var(--card)" stroke={cueIndex <= 1 ? 'var(--cat-amber)' : 'var(--border)'} strokeWidth={cueIndex <= 1 ? 2.5 : 1.5} />
            <text x="124" y="28" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="700">非独立扭力梁（左右牵连）</text>
            <line x1="60" y1={134 - Math.max(0, bump)} x2="188" y2={134 - Math.max(0, bump) * 0.45} stroke="var(--cat-red)" strokeWidth="6" strokeLinecap="round" />
            <rect x="46" y={108 - Math.max(0, bump)} width="24" height="52" rx="6" fill="var(--foreground)" />
            <rect x="178" y={108 - Math.max(0, bump) * 0.45} width="24" height="52" rx="6" fill="var(--foreground)" />
            <text x="124" y="190" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11.5">省空间低成本 · 单侧压坑会扯偏对侧轮</text>
          </g>
          {/* Right: Double Wishbone / Multilink (independent) */}
          <g transform="translate(336, 82)">
            <rect x="0" y="0" width="248" height="214" rx="10" fill="var(--card)" stroke={cueIndex >= 2 ? 'var(--cat-green)' : 'var(--border)'} strokeWidth={cueIndex >= 2 ? 2.5 : 1.5} />
            <text x="124" y="28" textAnchor="middle" fill="var(--foreground)" fontSize="13" fontWeight="700">双叉臂 / 多连杆（独立精准贴地）</text>
            <rect x="86" y="76" width="76" height="44" rx="6" fill="var(--sunken)" stroke="var(--cat-blue)" strokeWidth="2" />
            <line x1="90" y1="88" x2="62" y2={116 - Math.max(0, bump)} stroke="var(--cat-teal)" strokeWidth="3.5" />
            <line x1="86" y1="112" x2="60" y2={144 - Math.max(0, bump)} stroke="var(--cat-blue)" strokeWidth="4" />
            <line x1="158" y1="88" x2="186" y2="116" stroke="var(--cat-teal)" strokeWidth="3.5" />
            <line x1="162" y1="112" x2="188" y2="144" stroke="var(--cat-blue)" strokeWidth="4" />
            <rect x="46" y={104 - Math.max(0, bump)} width="24" height="52" rx="6" fill="var(--foreground)" />
            <rect x="178" y="104" width="24" height="52" rx="6" fill="var(--foreground)" />
            <text x="124" y="190" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11.5">上下叉臂锁死外倾角 · 过弯与压坑互不干扰</text>
          </g>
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
