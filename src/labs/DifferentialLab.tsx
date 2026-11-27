import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSwitch } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

export const DifferentialLab: React.FC = () => {
  const [steerDeg, setSteerDeg] = useState(25); // -35 (left) .. +35 (right)
  const [rightIceSlip, setRightIceSlip] = useState(false);
  const [diffLock, setDiffLock] = useState(false);

  const [leftAng, setLeftAng] = useState(0);
  const [rightAng, setRightAng] = useState(0);
  const [spiderAng, setSpiderAng] = useState(0);
  const [ringAng, setRingAng] = useState(0);

  const refs = useRef({ l: 0, r: 0, s: 0, ring: 0 });
  const baseRpm = 200;

  let leftRpm = baseRpm;
  let rightRpm = baseRpm;

  if (diffLock) {
    leftRpm = baseRpm;
    rightRpm = baseRpm;
  } else if (rightIceSlip) {
    leftRpm = 0;
    rightRpm = baseRpm * 2;
  } else {
    const delta = (steerDeg / 35) * 95;
    leftRpm = Math.round(baseRpm + delta);
    rightRpm = Math.round(baseRpm - delta);
  }

  const spiderRpm = Math.round((rightRpm - leftRpm) * 0.5);

  useRafLoop((dt) => {
    const scale = 1.6;
    refs.current.l = (refs.current.l + dt * leftRpm * scale) % 360;
    refs.current.r = (refs.current.r + dt * rightRpm * scale) % 360;
    refs.current.s = (refs.current.s + dt * spiderRpm * scale) % 360;
    refs.current.ring = (refs.current.ring + dt * baseRpm * scale) % 360;

    setLeftAng(refs.current.l);
    setRightAng(refs.current.r);
    setSpiderAng(refs.current.s);
    setRingAng(refs.current.ring);
  });

  const handleReset = () => {
    setSteerDeg(25);
    setRightIceSlip(false);
    setDiffLock(false);
  };

  // Multi-tread wheel helper so speed difference is unmistakably obvious at a glance
  const renderTreads = (ang: number, color: string) =>
    [0, 0.33, 0.66].map((offset, i) => {
      const y = -34 + ((((ang / 360) + offset) % 1) * 68);
      return (
        <line
          key={i}
          x1="-14"
          y1={y}
          x2="14"
          y2={y}
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      );
    });

  const turnLabel =
    rightIceSlip && !diffLock
      ? '右轮踩冰空转，动力全从阻力小的一侧漏光！'
      : diffLock
        ? '差速锁已锁死：左右半轴变成一根硬铁棍，强制同速'
        : steerDeg === 0
          ? '直行：左右路程一样长，中间行星齿轮完全不自转'
          : steerDeg > 0
            ? '向右转弯：左轮走外圈(路长·转得快)，右轮走内圈(路短·转得慢)'
            : '向左转弯：右轮走外圈(路长·转得快)，左轮走内圈(路短·转得慢)';

  return (
    <LabShell
      title="差速器与差速锁「转速天平」实验台"
      instruction="向右打方向看左侧外轮胎纹滚动得比右侧快；再打开「右轮踩上冰面」看开放差速器为何会困车，最后打开「差速锁」脱困。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 232" className="w-full h-auto block">
          {/* Top intuition banner */}
          <text
            x="230"
            y="22"
            textAnchor="middle"
            fill={rightIceSlip && !diffLock ? 'var(--cat-red)' : 'var(--foreground)'}
            fontSize="11"
            fontWeight="600"
          >
            {turnLabel}
          </text>

          {/* Driveshaft from top */}
          <line x1="230" y1="32" x2="230" y2="66" stroke="var(--foreground)" strokeWidth="7" />
          <text x="242" y="52" fill="var(--muted-foreground)" fontSize="10">
            发动机传入 {baseRpm} RPM
          </text>

          {/* Ice patch under right wheel */}
          {rightIceSlip && (
            <g>
              <rect x="356" y="64" width="84" height="108" rx="10" fill="var(--cat-blue)" opacity="0.16" stroke="var(--cat-blue)" strokeDasharray="4 4" />
              <text x="398" y="56" textAnchor="middle" fill="var(--cat-blue)" fontSize="10" fontWeight="700">
                光滑冰面 (0 阻力)
              </text>
            </g>
          )}

          {/* Path length arc indicators when turning on dry road */}
          {!rightIceSlip && !diffLock && steerDeg !== 0 && (
            <g>
              <text x="62" y="58" textAnchor="middle" fill="var(--cat-blue)" fontSize="10" fontWeight="600">
                {steerDeg > 0 ? '外道 · 弧线更长' : '内道 · 弧线更短'}
              </text>
              <text x="398" y="58" textAnchor="middle" fill="var(--cat-orange)" fontSize="10" fontWeight="600">
                {steerDeg > 0 ? '内道 · 弧线更短' : '外道 · 弧线更长'}
              </text>
            </g>
          )}

          {/* Differential Housing */}
          <rect
            x="170"
            y="66"
            width="120"
            height="108"
            rx="14"
            fill="var(--card)"
            stroke={diffLock ? 'var(--cat-green)' : 'var(--foreground)'}
            strokeWidth="2.2"
          />

          {/* Ring gear */}
          <rect x="156" y="70" width="14" height="100" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.6" />
          <circle cx="163" cy={80 + ((ringAng / 360) * 80)} r="3" fill="var(--cat-orange)" />

          {/* Left axle & tire */}
          <line x1="80" y1="120" x2="188" y2="120" stroke="var(--cat-blue)" strokeWidth="8" />
          <rect x="188" y="96" width="12" height="48" rx="2" fill="var(--cat-blue)" opacity="0.8" />
          <g transform="translate(62, 120)">
            <rect x="-18" y="-42" width="36" height="84" rx="6" fill="var(--muted)" stroke="var(--cat-blue)" strokeWidth="2.5" />
            {renderTreads(leftAng, 'var(--cat-blue)')}
          </g>

          {/* Right axle & tire */}
          <line x1="272" y1="120" x2="380" y2="120" stroke="var(--cat-orange)" strokeWidth="8" />
          <rect x="260" y="96" width="12" height="48" rx="2" fill="var(--cat-orange)" opacity="0.8" />
          <g transform="translate(398, 120)">
            <rect x="-18" y="-42" width="36" height="84" rx="6" fill="var(--muted)" stroke="var(--cat-orange)" strokeWidth="2.5" />
            {renderTreads(rightAng, 'var(--cat-orange)')}
          </g>

          {/* Center Spider Gear */}
          <g transform={`translate(230, 120) rotate(${spiderAng})`}>
            <circle r="20" fill="var(--card)" stroke="var(--cat-purple)" strokeWidth="2.4" />
            <line x1="-15" y1="0" x2="15" y2="0" stroke="var(--cat-purple)" strokeWidth="3" />
            <line x1="0" y1="-15" x2="0" y2="15" stroke="var(--cat-purple)" strokeWidth="3" />
          </g>
          <text x="230" y="164" textAnchor="middle" fill="var(--cat-purple)" fontSize="9.5" fontWeight="600">
            {spiderRpm === 0 ? '行星齿轮：静止' : '行星齿轮：自转差速'}
          </text>

          {/* Diff lock bar */}
          {diffLock && (
            <rect
              x="196"
              y="112"
              width="68"
              height="16"
              rx="4"
              fill="var(--cat-green)"
              fillOpacity="0.28"
              stroke="var(--cat-green)"
              strokeWidth="2"
            />
          )}

          {/* Wheel speed readouts */}
          <text x="62" y="182" textAnchor="middle" fill="var(--cat-blue)" fontSize="11.5" fontWeight="700" className="tabular">
            左轮 {leftRpm} RPM
          </text>
          <text x="398" y="182" textAnchor="middle" fill="var(--cat-orange)" fontSize="11.5" fontWeight="700" className="tabular">
            右轮 {rightRpm} RPM
          </text>

          {/* Conservation equation */}
          <text x="230" y="212" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11" className="tabular">
            转速天平恒等式：左轮 ({leftRpm}) + 右轮 ({rightRpm}) = 2 × {baseRpm} = {leftRpm + rightRpm} RPM
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSlider
            label="转弯方向（左右对比谁走外道、谁走内道）"
            value={steerDeg}
            min={-35}
            max={35}
            step={1}
            formatValue={(v) => (v === 0 ? '直行 0°' : v < 0 ? `向左转 ${Math.abs(v)}°` : `向右转 ${v}°`)}
            dotColor="var(--cat-purple)"
            onChange={setSteerDeg}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LabSwitch
              label="让右轮踩上光滑冰面"
              description="右轮完全失去阻力，看看动力往哪边跑"
              checked={rightIceSlip}
              onChange={setRightIceSlip}
            />
            <LabSwitch
              label="打开硬派差速锁"
              description="把左右半轴强行锁成一体，强制两边一起转"
              checked={diffLock}
              onChange={setDiffLock}
            />
          </div>
        </div>
      }
      metrics={[
        { label: '左轮转速', value: `${leftRpm}`, unit: 'RPM', dotColor: 'var(--cat-blue)' },
        { label: '右轮转速', value: `${rightRpm}`, unit: 'RPM', dotColor: 'var(--cat-orange)' },
        {
          label: '中间行星齿轮',
          value: spiderRpm === 0 ? '不自转' : `${Math.abs(spiderRpm)} RPM`,
          sub: spiderRpm === 0 ? '两边同速' : '正在分配快慢差',
          dotColor: 'var(--cat-purple)',
        },
        {
          label: '车辆脱困状态',
          value: diffLock || !rightIceSlip ? '正常前进' : '原地困车',
          dotColor: diffLock || !rightIceSlip ? 'var(--cat-green)' : 'var(--cat-red)',
        },
      ]}
      summary={
        <span>
          {rightIceSlip && !diffLock
            ? `开放式差速器就像一个「怕累的搬运工」：右轮踩上冰面毫无阻力，于是全车动力都偷懒送给了右轮（400 RPM 疯狂空转），抓地正常的左轮反而 0 转不动！`
            : diffLock
              ? '锁上差速锁后，中间齿轮不再允许偷懒差速，强制左右两轮同速旋转，有抓地力的左轮立刻把车拉出冰面。'
              : steerDeg === 0
                ? '直行时左右轮走过的路一样长，中央行星齿轮完全不自转，像一根实心铁轴一样同步驱动。'
                : `转弯时外侧轮走大圈、内侧轮走小圈。中央行星齿轮自动自转，把内侧轮省下来的圈数一分不少补给外侧轮（总和永远等于 400 RPM）。`}
        </span>
      }
    />
  );
};
