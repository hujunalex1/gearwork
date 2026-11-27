import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

export const ClutchFlywheelLab: React.FC = () => {
  const [pedalPct, setPedalPct] = useState(40); // 0 = engaged, 100 = fully depressed
  const [engineRpm, setEngineRpm] = useState(2200);
  const [flyPhase, setFlyPhase] = useState(0);
  const [outPhase, setOutPhase] = useState(0);
  const flyRef = useRef(0);
  const outRef = useRef(0);

  const clampFrac = Math.max(0, Math.min(1, 1 - (pedalPct - 18) / 57));
  const isHalfClutch = clampFrac > 0.02 && clampFrac < 0.98;
  const isDisengaged = clampFrac <= 0.02;

  const inputShaftRpm = Math.round(engineRpm * clampFrac);
  const slipRpm = engineRpm - inputShaftRpm;
  const frictionHeatW = Math.round(slipRpm * clampFrac * 2.8);
  const stateLabel = isDisengaged ? '完全脱开（切断动力）' : isHalfClutch ? '半联动（摩擦打滑中）' : '死死夹紧（同速传递）';
  const stateColor = isDisengaged
    ? 'var(--cat-blue)'
    : isHalfClutch
      ? 'var(--cat-orange)'
      : 'var(--cat-green)';

  useRafLoop((dt) => {
    const fSpeed = (engineRpm / 1000) * 180;
    const oSpeed = (inputShaftRpm / 1000) * 180;
    flyRef.current = (flyRef.current + dt * fSpeed) % 360;
    outRef.current = (outRef.current + dt * oSpeed) % 360;
    setFlyPhase(flyRef.current);
    setOutPhase(outRef.current);
  });

  const plateOffset = (1 - clampFrac) * 26;
  const forkPull = (pedalPct / 100) * 16;

  const handleReset = () => {
    setPedalPct(40);
    setEngineRpm(2200);
  };

  return (
    <LabShell
      title="离合器与飞轮「夹紧/松开」实验台"
      instruction="把滑块从 0%（松开脚）拖到 50%（半联动）再到 100%（踩死踏板），直接观察压盘怎么像夹子一样松开摩擦片。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 236" className="w-full h-auto block">
          {/* Top part callouts */}
          <text x="136" y="24" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontWeight="600">飞轮</text>
          <text x="163" y="24" textAnchor="middle" fill="var(--cat-blue)" fontSize="10" fontWeight="600">摩擦片</text>
          <text x="196" y="24" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontWeight="600">压盘</text>
          <text x="245" y="24" textAnchor="middle" fill="var(--cat-purple)" fontSize="10" fontWeight="600">杠杆弹簧</text>

          {/* Engine Crankshaft & Flywheel */}
          <rect x="28" y="96" width="96" height="22" rx="3" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2" />
          <rect x="124" y="42" width="24" height="130" rx="4" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2.2" />

          {/* Flywheel spinning dial */}
          <g transform={`translate(72, 62) rotate(${flyPhase})`}>
            <circle r="15" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2" strokeDasharray="5 4" />
            <line x1="0" y1="0" x2="12" y2="0" stroke="var(--cat-orange)" strokeWidth="2.5" />
          </g>
          <text x="72" y="139" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            发动机不停在转
          </text>
          <text x="72" y="154" textAnchor="middle" fill="var(--cat-orange)" fontSize="10.5" className="tabular">
            {engineRpm} RPM
          </text>

          {/* Clamping arrows when fully engaged */}
          {!isDisengaged && !isHalfClutch && (
            <g>
              <text x="163" y="197" textAnchor="middle" fill="var(--cat-green)" fontSize="10" fontWeight="700">
                ← 紧紧夹死，零打滑 →
              </text>
            </g>
          )}

          {/* Air gap highlight when disengaged */}
          {isDisengaged && (
            <g>
              <line x1="150" y1="54" x2="150" y2="160" stroke="var(--cat-blue)" strokeWidth="2" strokeDasharray="4 4" />
              <text x="166" y="197" textAnchor="middle" fill="var(--cat-blue)" fontSize="10" fontWeight="700">
                已拉开缝隙 · 动力完全切断
              </text>
            </g>
          )}

          {/* Friction heat glow + rising sparks when half-clutch */}
          {isHalfClutch && (
            <g>
              <rect
                x="146"
                y="50"
                width="18"
                height="114"
                rx="4"
                fill="var(--cat-orange)"
                opacity={0.25 + 0.35 * Math.sin((flyPhase * Math.PI) / 180) ** 2}
              />
              <text x="165" y="197" textAnchor="middle" fill="var(--cat-orange)" fontSize="10" fontWeight="700">
                摩擦生热中 ({frictionHeatW} W)
              </text>
            </g>
          )}

          {/* Clutch friction disc + output spline shaft */}
          <g transform={`translate(${plateOffset * 0.35}, 0)`}>
            <rect
              x="154"
              y="52"
              width="14"
              height="110"
              rx="3"
              fill={isHalfClutch ? 'var(--cat-orange)' : 'var(--cat-blue)'}
              fillOpacity="0.32"
              stroke={isHalfClutch ? 'var(--cat-orange)' : 'var(--cat-blue)'}
              strokeWidth="2"
            />
            <rect x="168" y="97" width="184" height="20" rx="3" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2" />
          </g>

          {/* Pressure plate */}
          <g transform={`translate(${plateOffset}, 0)`}>
            <rect x="174" y="48" width="18" height="118" rx="3" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
          </g>

          {/* Clutch cover */}
          <path d="M 148 36 H 236 V 66 M 148 178 H 236 V 148" fill="none" stroke="var(--foreground)" strokeWidth="2.2" />

          {/* Diaphragm spring lever */}
          <line x1="192" y1="56" x2={252 - forkPull} y2="92" stroke="var(--cat-purple)" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="192" y1="158" x2={252 - forkPull} y2="122" stroke="var(--cat-purple)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="212" cy="70" r="3.5" fill="var(--foreground)" />
          <circle cx="212" cy="144" r="3.5" fill="var(--foreground)" />

          {/* Release bearing + push arrow from pedal */}
          <rect x={248 - forkPull} y="84" width="16" height="46" rx="4" fill="var(--muted)" stroke="var(--cat-purple)" strokeWidth="2" />
          {pedalPct > 10 && (
            <text x={286 - forkPull} y="82" fill="var(--cat-purple)" fontSize="9.5" fontWeight="600">
              ← 踏板往左顶
            </text>
          )}

          {/* Mini foot pedal on bottom-right */}
          <g transform="translate(306, 152)">
            <circle cx="0" cy="0" r="3" fill="var(--foreground)" />
            <g transform={`rotate(${pedalPct * 0.32})`}>
              <line x1="0" y1="0" x2="0" y2="28" stroke="var(--cat-purple)" strokeWidth="3" />
              <rect x="-10" y="26" width="20" height="7" rx="2" fill="var(--cat-purple)" />
            </g>
            <text x="18" y="20" fill="var(--muted-foreground)" fontSize="9.5">脚踩踏板 {pedalPct}%</text>
          </g>

          {/* Input shaft spin indicator */}
          <g transform={`translate(396, 107) rotate(${outPhase})`}>
            <circle r="18" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.2" strokeDasharray="6 4" />
            <line x1="0" y1="0" x2="14" y2="0" stroke="var(--cat-blue)" strokeWidth="2.8" />
          </g>
          <text x="396" y="142" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            去往车轮侧
          </text>
          <text x="396" y="156" textAnchor="middle" fill="var(--cat-blue)" fontSize="10.5" className="tabular">
            {inputShaftRpm} RPM
          </text>

          <text x="230" y="222" textAnchor="middle" fill={stateColor} fontSize="12" fontWeight="700">
            {stateLabel}
          </text>
        </svg>
      }
      controls={
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <LabSlider
            label="左脚踩离合踏板（0%=松脚，100%=踩到底）"
            value={pedalPct}
            min={0}
            max={100}
            step={1}
            unit="%"
            dotColor="var(--cat-purple)"
            onChange={setPedalPct}
          />
          <LabSlider
            label="发动机当前转速"
            value={engineRpm}
            min={800}
            max={4500}
            step={100}
            unit="RPM"
            dotColor="var(--cat-orange)"
            onChange={setEngineRpm}
          />
        </div>
      }
      metrics={[
        { label: '当前状态', value: isDisengaged ? '完全脱开' : isHalfClutch ? '半联动滑摩' : '紧紧夹死', dotColor: stateColor },
        { label: '压盘夹紧程度', value: `${Math.round(clampFrac * 100)}`, unit: '%' },
        {
          label: '传给车轮侧转速',
          value: `${inputShaftRpm}`,
          unit: 'RPM',
          sub: `两边转速差 ${slipRpm} RPM`,
          dotColor: 'var(--cat-blue)',
        },
        {
          label: '打滑发热功率',
          value: `${frictionHeatW}`,
          unit: 'W',
          sub: isHalfClutch ? '相当于烤炉在烤摩擦片' : '没有摩擦损耗',
          dotColor: isHalfClutch ? 'var(--cat-orange)' : 'var(--cat-green)',
        },
      ]}
      summary={
        <span>
          {isDisengaged
            ? '左脚踩到底：踏板把紫色杠杆弹簧往左顶，跷跷板另一头把压盘往右翘开，摩擦片彻底松绑，此时发动机空转、车轮静止，可以平顺换挡。'
            : isHalfClutch
              ? `半联动起步区：压盘只轻轻夹住一半，靠打滑摩擦力温柔把静止的车轮带起来（同时发热量达 ${frictionHeatW} W，车动起来后应尽快完全松脚）。`
              : '左脚完全松开：弹簧全力把摩擦片死死夹在飞轮上，两边转速一模一样，一丁点动力都不浪费。'}
        </span>
      }
    />
  );
};
