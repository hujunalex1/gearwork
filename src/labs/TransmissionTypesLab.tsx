import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

type GearboxType = 'mt' | 'at' | 'cvt' | 'dct' | 'ecvt';

interface GearboxMeta {
  name: string;
  coreLink: string;
  smoothness: string;
  efficiency: string;
  torqueCap: string;
  summary: string;
}

const GEARBOX_META: Record<GearboxType, GearboxMeta> = {
  mt: {
    name: 'MT 手动变速箱',
    coreLink: '单片摩擦离合 + 同步器滑套',
    smoothness: '取决于脚法（换挡有动力中断）',
    efficiency: '约 95%–97%',
    torqueCap: '高 · 结构皮实维修最便宜',
    summary:
      '驾驶员亲自踩离合切断动力，再推挡杆让同步器滑套扣合不同齿比的常啮合齿轮。机械效率最高、最耐用，但每次换挡都会出现短暂的动力中断。',
  },
  at: {
    name: 'AT 液力自动变速箱',
    coreLink: '液力变矩器 + 多组行星齿轮',
    smoothness: '极佳（液力柔性缓冲，低速不顿挫）',
    efficiency: '约 88%–93%（高速锁止后提升）',
    torqueCap: '极高 · 越野/大马力首选',
    summary:
      '靠灌满油液的「液力变矩器」（像两台面对面的电风扇）实现柔性起步与低速增扭，中高速自动刚性锁止省油；换挡靠液压多片离合器切换行星齿轮组合，平顺且扛大扭矩。',
  },
  cvt: {
    name: 'CVT 无级变速箱',
    coreLink: '双可变径锥轮 + 推力钢带/钢链',
    smoothness: '天花板（全程无挡位台阶）',
    efficiency: '约 85%–90%',
    torqueCap: '中低 · 忌频繁地板油防打滑',
    summary:
      '没有固定齿比齿轮，而是靠液压推挤主动与从动两对「锥形滑轮」改变夹紧半径，让钢带连续改变传动比，把发动机死死锁在最省油转速区间。',
  },
  dct: {
    name: 'DCT 双离合变速箱',
    coreLink: '双离合器（K1 奇挡 / K2 偶挡）',
    smoothness: '高速丝滑（干式低速堵车易过热抖动）',
    efficiency: '约 93%–96%',
    torqueCap: '湿式高 / 干式中等',
    summary:
      '本质是把两台手动变速箱合体：奇数挡挂在离合器 K1，偶数挡挂在 K2。跑在 3 挡时电脑已把 4 挡提前挂好，换挡只需毫秒级交替切换 K1/K2，换挡极快且省油。',
  },
  ecvt: {
    name: 'E-CVT / DHT 混动构型',
    coreLink: '行星排功率分流 + 双电机（MG1/MG2）',
    smoothness: '极佳（电机无缝补扭调速）',
    efficiency: '城市综合极省油',
    torqueCap: '由驱动电机与直驱挡决定',
    summary:
      '名字带 CVT 却没有钢带：利用一套行星齿轮把发动机、发电机 MG1 和驱动电机 MG2 耦合，用电机转速连续调节发动机工作点，低速纯电驱动，高速可直驱省油。',
  },
};

export const TransmissionTypesLab: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [gbType, setGbType] = useState<GearboxType>('at');
  const [speedKmh, setSpeedKmh] = useState(55);
  const [spinDeg, setSpinDeg] = useState(0);
  const spinRef = useRef(0);

  useRafLoop((dt) => {
    const baseRate = 80 + speedKmh * 2.8;
    spinRef.current = (spinRef.current + baseRate * dt) % 3600;
    setSpinDeg(spinRef.current);
  });

  const meta = GEARBOX_META[gbType];

  // Derived gear number for stepped gearboxes (1..6)
  const gearIdx =
    speedKmh < 20 ? 1 : speedKmh < 40 ? 2 : speedKmh < 62 ? 3 : speedKmh < 88 ? 4 : speedKmh < 115 ? 5 : 6;
  const isOddGear = gearIdx % 2 === 1;
  const speedRatio = speedKmh / 140; // 0..1

  // Engine RPM profile differs noticeably between stepped vs CVT vs E-CVT
  const engineRpm = (() => {
    if (gbType === 'cvt') {
      return Math.round(1400 + speedRatio * 1400); // Holds engine smoothly in optimal band
    }
    if (gbType === 'ecvt') {
      if (speedKmh < 30) return 0; // Pure EV crawl
      return Math.round(1350 + speedRatio * 1250);
    }
    // Stepped sawtooth RPM curve
    const bandFloors = [0, 0, 20, 40, 62, 88, 115];
    const bandCeils = [0, 20, 40, 62, 88, 115, 145];
    const localProgress = Math.min(1, Math.max(0, (speedKmh - bandFloors[gearIdx]) / (bandCeils[gearIdx] - bandFloors[gearIdx])));
    return Math.round(1450 + localProgress * 1850);
  })();

  // Build speed-vs-RPM curve on right chart
  const rpmCurvePoints = React.useMemo(() => {
    const pts: string[] = [];
    for (let s = 0; s <= 140; s += 2) {
      const px = 292 + (s / 140) * 148;
      let r = 1500;
      if (gbType === 'cvt') {
        r = 1400 + (s / 140) * 1400;
      } else if (gbType === 'ecvt') {
        r = s < 30 ? 850 : 1350 + (s / 140) * 1250;
      } else {
        const g = s < 20 ? 1 : s < 40 ? 2 : s < 62 ? 3 : s < 88 ? 4 : s < 115 ? 5 : 6;
        const f = [0, 0, 20, 40, 62, 88, 115][g];
        const c = [0, 20, 40, 62, 88, 115, 145][g];
        r = 1450 + ((s - f) / (c - f)) * 1850;
      }
      const py = 146 - ((r - 800) / 3000) * 76;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [gbType]);

  const curDotX = 292 + (speedKmh / 140) * 148;
  const curDotY = 146 - ((Math.max(850, engineRpm) - 800) / 3000) * 76;

  const renderCutaway = () => {
    const inRot = spinDeg;
    const outRot = spinDeg * (0.35 + speedRatio * 0.9);
    const flowDash = -(spinDeg * 0.5);

    if (gbType === 'mt') {
      const sleeveX = 112 + ((gearIdx - 1) % 3) * 42;
      return (
        <g>
          {/* Engine Input Shaft */}
          <line x1="26" y1="88" x2="238" y2="88" stroke="var(--cat-orange)" strokeWidth="5" strokeLinecap="round" />
          {/* Output Shaft */}
          <line x1="68" y1="142" x2="254" y2="142" stroke="var(--cat-blue)" strokeWidth="5" strokeLinecap="round" />
          {/* Clutch Disc */}
          <rect x="46" y="70" width="12" height="36" rx="3" fill="var(--cat-amber)" stroke="var(--foreground)" strokeWidth="1.6" />
          <text x="52" y="62" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5">离合器</text>
          {/* 3 Gear Pairs */}
          {[0, 1, 2].map((i) => {
            const gx = 112 + i * 42;
            const rTop = 14 + i * 4;
            const rBot = 24 - i * 4;
            const active = (gearIdx - 1) % 3 === i;
            return (
              <g key={i}>
                <circle cx={gx} cy="88" r={rTop} fill="var(--card)" stroke={active ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth={active ? 2.5 : 1.5} strokeDasharray="5 3" />
                <circle cx={gx} cy="142" r={rBot} fill="var(--card)" stroke={active ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth={active ? 2.5 : 1.5} strokeDasharray="5 3" />
              </g>
            );
          })}
          {/* Synchronizer Sleeve */}
          <rect x={sleeveX - 10} y="132" width="20" height="20" rx="3" fill="var(--cat-green)" opacity="0.85" />
          <text x={sleeveX} y="176" textAnchor="middle" fill="var(--cat-green)" fontSize="10.5" fontWeight="700">
            同步器锁止当前 {gearIdx} 挡
          </text>
          <text x="142" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
            纯齿轮硬咬合 · 效率最高，换挡需断开离合
          </text>
        </g>
      );
    }

    if (gbType === 'at') {
      const locked = speedKmh >= 45;
      return (
        <g>
          {/* Torque Converter Housing */}
          <rect x="28" y="66" width="84" height="92" rx="18" fill="color-mix(in oklab, var(--cat-amber) 14%, var(--card))" stroke="var(--cat-amber)" strokeWidth="2" />
          <text x="70" y="58" textAnchor="middle" fill="var(--cat-amber)" fontSize="10.5" fontWeight="700">液力变矩器</text>
          {/* Pump & Turbine Fan blades */}
          <g transform={`translate(52, 112) rotate(${inRot})`}>
            <circle r="16" fill="none" stroke="var(--cat-orange)" strokeWidth="2.5" strokeDasharray="6 4" />
            <line x1="-12" y1="0" x2="12" y2="0" stroke="var(--cat-orange)" strokeWidth="2" />
          </g>
          <g transform={`translate(88, 112) rotate(${outRot})`}>
            <circle r="16" fill="none" stroke="var(--cat-blue)" strokeWidth="2.5" strokeDasharray="6 4" />
            <line x1="-12" y1="0" x2="12" y2="0" stroke="var(--cat-blue)" strokeWidth="2" />
          </g>
          {/* Oil circulation */}
          <path d="M 54 90 Q 70 80 86 90 M 86 134 Q 70 144 54 134" fill="none" stroke="var(--cat-amber)" strokeWidth="2" strokeDasharray="4 4" strokeDashoffset={flowDash} />
          <text x="70" y="172" textAnchor="middle" fill={locked ? 'var(--cat-green)' : 'var(--cat-amber)'} fontSize="10" fontWeight="700">
            {locked ? '锁止离合器已直连省油' : '液力油液柔性传递+增扭'}
          </text>

          {/* Connecting shaft */}
          <line x1="112" y1="112" x2="152" y2="112" stroke="var(--foreground)" strokeWidth="4" />

          {/* Planetary Gear Set */}
          <g transform="translate(196, 112)">
            <circle r="44" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="3" strokeDasharray="7 4" />
            <g transform={`rotate(${outRot * 0.6})`}>
              {[0, 120, 240].map((a) => {
                const radA = (a * Math.PI) / 180;
                const px = Math.cos(radA) * 26;
                const py = Math.sin(radA) * 26;
                return (
                  <g key={a} transform={`translate(${px}, ${py}) rotate(${-inRot})`}>
                    <circle r="11" fill="var(--muted)" stroke="var(--cat-blue)" strokeWidth="2" strokeDasharray="4 2" />
                  </g>
                );
              })}
            </g>
            <g transform={`rotate(${inRot})`}>
              <circle r="13" fill="var(--cat-orange)" opacity="0.85" />
            </g>
          </g>
          <text x="196" y="58" textAnchor="middle" fill="var(--cat-purple)" fontSize="10.5" fontWeight="700">
            行星齿轮排 ({gearIdx} 挡)
          </text>
          <text x="142" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
            靠油液起步极柔顺 · 行星排切换挡位扛大扭矩
          </text>
        </g>
      );
    }

    if (gbType === 'cvt') {
      // Primary radius grows with speed; secondary shrinks smoothly
      const rPrim = 16 + speedRatio * 24; // 16..40
      const rSec = 42 - speedRatio * 24;  // 42..18
      const x1 = 84;
      const x2 = 200;
      const cy = 114;
      return (
        <g>
          {/* Steel belt upper and lower tangent lines */}
          <line x1={x1} y1={cy - rPrim} x2={x2} y2={cy - rSec} stroke="var(--cat-teal)" strokeWidth="4.5" strokeDasharray="8 5" strokeDashoffset={flowDash} />
          <line x1={x1} y1={cy + rPrim} x2={x2} y2={cy + rSec} stroke="var(--cat-teal)" strokeWidth="4.5" strokeDasharray="8 5" strokeDashoffset={-flowDash} />

          {/* Primary Pulley */}
          <circle cx={x1} cy={cy} r="44" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
          <g transform={`translate(${x1}, ${cy}) rotate(${inRot})`}>
            <circle r={rPrim} fill="color-mix(in oklab, var(--cat-orange) 18%, var(--card))" stroke="var(--cat-orange)" strokeWidth="3" />
            <line x1={-rPrim + 4} y1="0" x2={rPrim - 4} y2="0" stroke="var(--cat-orange)" strokeWidth="2" />
          </g>
          <text x={x1} y="58" textAnchor="middle" fill="var(--cat-orange)" fontSize="10.5" fontWeight="700">
            主动锥轮 (半径 {rPrim.toFixed(0)})
          </text>

          {/* Secondary Pulley */}
          <circle cx={x2} cy={cy} r="44" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
          <g transform={`translate(${x2}, ${cy}) rotate(${outRot})`}>
            <circle r={rSec} fill="color-mix(in oklab, var(--cat-blue) 18%, var(--card))" stroke="var(--cat-blue)" strokeWidth="3" />
            <line x1={-rSec + 4} y1="0" x2={rSec - 4} y2="0" stroke="var(--cat-blue)" strokeWidth="2" />
          </g>
          <text x={x2} y="58" textAnchor="middle" fill="var(--cat-blue)" fontSize="10.5" fontWeight="700">
            从动锥轮 (半径 {rSec.toFixed(0)})
          </text>

          <text x="142" y="176" textAnchor="middle" fill="var(--cat-teal)" fontSize="11" fontWeight="700">
            连续无级速比：{(rSec / rPrim).toFixed(2)} : 1
          </text>
          <text x="142" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
            拖动车速看锥轮夹紧变径 · 全程零顿挫无台阶
          </text>
        </g>
      );
    }

    if (gbType === 'dct') {
      const nextGear = Math.min(6, gearIdx + 1);
      return (
        <g>
          {/* K1 Odd Shaft (Top) */}
          <line x1="48" y1="84" x2="236" y2="84" stroke={isOddGear ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth={isOddGear ? 5 : 2.5} strokeDasharray={isOddGear ? '10 6' : undefined} strokeDashoffset={isOddGear ? flowDash : 0} />
          <rect x="40" y="70" width="26" height="28" rx="5" fill={isOddGear ? 'var(--cat-orange)' : 'var(--muted)'} />
          <text x="53" y="88" textAnchor="middle" fill={isOddGear ? '#fff' : 'var(--muted-foreground)'} fontSize="10.5" fontWeight="700">K1</text>
          <rect x="112" y="68" width="96" height="32" rx="6" fill="var(--card)" stroke={isOddGear ? 'var(--cat-orange)' : 'var(--border)'} strokeWidth="2" />
          <text x="160" y="88" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="600">
            奇数轴 (1 · 3 · 5)
          </text>

          {/* K2 Even Shaft (Bottom) */}
          <line x1="48" y1="142" x2="236" y2="142" stroke={!isOddGear ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth={!isOddGear ? 5 : 2.5} strokeDasharray={!isOddGear ? '10 6' : undefined} strokeDashoffset={!isOddGear ? flowDash : 0} />
          <rect x="40" y="128" width="26" height="28" rx="5" fill={!isOddGear ? 'var(--cat-blue)' : 'var(--muted)'} />
          <text x="53" y="146" textAnchor="middle" fill={!isOddGear ? '#fff' : 'var(--muted-foreground)'} fontSize="10.5" fontWeight="700">K2</text>
          <rect x="112" y="126" width="96" height="32" rx="6" fill="var(--card)" stroke={!isOddGear ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth="2" />
          <text x="160" y="146" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="600">
            偶数轴 (2 · 4 · 6)
          </text>

          {/* Merge to Output */}
          <line x1="236" y1="84" x2="236" y2="142" stroke="var(--foreground)" strokeWidth="3.5" />
          <line x1="236" y1="113" x2="262" y2="113" stroke="var(--cat-green)" strokeWidth="5" />

          <text x="142" y="178" textAnchor="middle" fill="var(--cat-green)" fontSize="11" fontWeight="700">
            当前发力：{gearIdx} 挡（{isOddGear ? 'K1 接合' : 'K2 接合'}） · 预挂待命：{nextGear} 挡
          </text>
          <text x="142" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
            两根轴接力换挡 · 毫秒级切换几乎无动力中断
          </text>
        </g>
      );
    }

    // E-CVT Planetary Power Split
    const evOnly = speedKmh < 30;
    return (
      <g>
        {/* Engine Box */}
        <rect x="22" y="66" width="66" height="36" rx="6" fill="var(--card)" stroke={evOnly ? 'var(--border)' : 'var(--cat-orange)'} strokeWidth="2" />
        <text x="55" y="88" textAnchor="middle" fill={evOnly ? 'var(--faint-foreground)' : 'var(--cat-orange)'} fontSize="10.5" fontWeight="700">
          {evOnly ? '引擎停机' : '发动机'}
        </text>
        {/* MG1 Generator */}
        <rect x="22" y="126" width="66" height="36" rx="6" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="2" />
        <text x="55" y="148" textAnchor="middle" fill="var(--cat-purple)" fontSize="10.5" fontWeight="700">MG1 调速</text>

        {/* Flow lines to planetary gear */}
        <line x1="88" y1="84" x2="128" y2="104" stroke={evOnly ? 'var(--border)' : 'var(--cat-orange)'} strokeWidth="3" strokeDasharray="6 4" strokeDashoffset={evOnly ? 0 : flowDash} />
        <line x1="88" y1="144" x2="128" y2="124" stroke="var(--cat-purple)" strokeWidth="3" strokeDasharray="6 4" strokeDashoffset={flowDash} />

        {/* Central Power-Split Planetary */}
        <g transform="translate(158, 114)">
          <circle r="32" fill="var(--card)" stroke="var(--cat-teal)" strokeWidth="2.5" strokeDasharray="6 3" />
          <g transform={`rotate(${outRot * 0.7})`}>
            {[0, 120, 240].map((a) => {
              const radA = (a * Math.PI) / 180;
              return <circle key={a} cx={Math.cos(radA) * 18} cy={Math.sin(radA) * 18} r="7" fill="var(--cat-teal)" opacity="0.7" />;
            })}
          </g>
          <circle r="9" fill="var(--cat-purple)" />
        </g>

        {/* MG2 Traction Motor + Output */}
        <line x1="190" y1="114" x2="210" y2="114" stroke="var(--cat-green)" strokeWidth="4" />
        <rect x="210" y="92" width="54" height="44" rx="7" fill="color-mix(in oklab, var(--cat-green) 16%, var(--card))" stroke="var(--cat-green)" strokeWidth="2" />
        <text x="237" y="111" textAnchor="middle" fill="var(--cat-green)" fontSize="10.5" fontWeight="700">MG2</text>
        <text x="237" y="126" textAnchor="middle" fill="var(--foreground)" fontSize="9.5">直驱车轮</text>

        <text x="142" y="178" textAnchor="middle" fill="var(--cat-green)" fontSize="11" fontWeight="700">
          {evOnly ? '低速纯电静谧行驶（零油耗）' : '行星排无缝分流 · 发动机恒定高效区'}
        </text>
        <text x="142" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
          无传统钢带与换挡拨叉 · 靠电机调速实现无级变速
        </text>
      </g>
    );
  };

  return (
    <LabShell
      title="五大变速箱结构对比实验台"
      instruction="切换 MT / AT / CVT / DCT / E-CVT，并拖动车速滑块观察内部动力传递结构与右侧发动机转速曲线的差异。"
      onReset={() => {
        setGbType('at');
        setSpeedKmh(55);
      }}
      compact={compact}
      stage={
        <svg viewBox="0 0 460 218" className="w-full h-auto block" role="img" aria-label="五大变速箱结构对比图">
          {/* Left mechanical schematic */}
          <rect x="10" y="10" width="264" height="198" rx="8" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="22" y="28" fill="var(--foreground)" fontSize="12" fontWeight="700">
            {meta.name}
          </text>
          {renderCutaway()}

          {/* Right RPM vs Speed curve */}
          <rect x="284" y="10" width="166" height="198" rx="8" fill="var(--background)" stroke="var(--border)" strokeWidth="1" />
          <text x="294" y="29" fill="var(--foreground)" fontSize="11.5" fontWeight="700">
            加速时转速变化曲线
          </text>
          <text x="294" y="45" fill="var(--faint-foreground)" fontSize="9.5">
            {gbType === 'cvt' || gbType === 'ecvt' ? '平顺连续，无锯齿换挡落差' : '每升一挡，转速锯齿式回落'}
          </text>

          {/* Chart grid */}
          <rect x="292" y="56" width="148" height="96" rx="5" fill="var(--sunken)" stroke="var(--border)" strokeWidth="1" />
          <line x1="292" y1="88" x2="440" y2="88" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="292" y1="120" x2="440" y2="120" stroke="var(--border)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={rpmCurvePoints} fill="none" stroke="var(--cat-blue)" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx={curDotX} cy={curDotY} r="4.5" fill="var(--cat-orange)" stroke="var(--card)" strokeWidth="1.5" />

          <text x="294" y="166" fill="var(--faint-foreground)" fontSize="9.5">0 km/h</text>
          <text x="438" y="166" textAnchor="end" fill="var(--faint-foreground)" fontSize="9.5">140 km/h</text>

          <text x="294" y="185" fill="var(--muted-foreground)" fontSize="10.5">
            当前车速：<tspan fill="var(--foreground)" fontWeight="700">{speedKmh} km/h</tspan>
          </text>
          <text x="294" y="200" fill="var(--muted-foreground)" fontSize="10.5">
            引擎转速：<tspan fill="var(--cat-orange)" fontWeight="700">{engineRpm === 0 ? '0 (纯电)' : `${engineRpm} RPM`}</tspan>
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="变速箱结构"
            value={gbType}
            onChange={setGbType}
            options={[
              { value: 'mt', label: 'MT 手动' },
              { value: 'at', label: 'AT 液力自动' },
              { value: 'cvt', label: 'CVT 钢带' },
              { value: 'dct', label: 'DCT 双离合' },
              { value: 'ecvt', label: 'E-CVT 混动' },
            ]}
          />
          <LabSlider
            label="模拟车速（观察换挡与转速变化）"
            value={speedKmh}
            min={5}
            max={140}
            step={1}
            unit="km/h"
            dotColor="var(--cat-blue)"
            onChange={setSpeedKmh}
          />
        </div>
      }
      metrics={[
        { label: '核心衔接机构', value: meta.coreLink, dotColor: 'var(--cat-orange)' },
        { label: '换挡平顺度', value: meta.smoothness, dotColor: 'var(--cat-green)' },
        { label: '传动效率', value: meta.efficiency, dotColor: 'var(--cat-blue)' },
        { label: '扭矩与特性', value: meta.torqueCap, dotColor: 'var(--cat-purple)' },
      ]}
      summary={meta.summary}
    />
  );
};
