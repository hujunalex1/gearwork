import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSwitch } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

export const BodyCrashSafetyLab: React.FC = () => {
  const [speedKmh, setSpeedKmh] = useState(64);
  const [crumpleEnabled, setCrumpleEnabled] = useState(true);
  const [running, setRunning] = useState(false);

  const simRef = useRef({ t: 0, finished: false });
  const [tUi, setTUi] = useState(0);
  const [finished, setFinished] = useState(false);

  const vMs = speedKmh / 3.6;
  const crumpleMs = 115;
  const rigidMs = 32;
  const totalCrashDurationMs = crumpleEnabled ? crumpleMs : rigidMs;
  const durationSec = totalCrashDurationMs / 1000;

  const calcPeakG = (ms: number) => Math.round(((Math.PI * vMs) / (2 * (ms / 1000))) / 9.81);
  const peakG = calcPeakG(totalCrashDurationMs);
  const altPeakG = calcPeakG(crumpleEnabled ? rigidMs : crumpleMs);
  const altMs = crumpleEnabled ? rigidMs : crumpleMs;

  const crushCm = crumpleEnabled
    ? Math.round(vMs * durationSec * 0.52 * 100)
    : Math.round(vMs * durationSec * 0.18 * 100);
  const cabinIntact = crumpleEnabled || speedKmh < 40;

  useRafLoop((dt) => {
    const s = simRef.current;
    if (s.finished) return;
    s.t += dt * 0.095;
    if (s.t >= durationSec) {
      s.t = durationSec;
      s.finished = true;
      setRunning(false);
      setFinished(true);
    }
    setTUi(s.t);
  }, running);

  const startCrash = () => {
    simRef.current = { t: 0, finished: false };
    setTUi(0);
    setFinished(false);
    setRunning(true);
  };

  const resetCrash = () => {
    simRef.current = { t: 0, finished: false };
    setTUi(0);
    setFinished(false);
    setRunning(false);
  };

  const progress = Math.min(1, tUi / durationSec);
  const curCrushPx = (crumpleEnabled ? 34 : 7) * Math.sin(progress * (Math.PI / 2));
  const approachGap = running || finished ? 0 : 12;
  const frontBeamWidth = Math.max(14, 52 - curCrushPx);

  // Accordion zigzag beam path inside the blue crumple zone so user SEES metal folding!
  const accordionPath = React.useMemo(() => {
    const folds = 5;
    const pts: string[] = [`M 2 50`];
    for (let i = 1; i <= folds; i++) {
      const x = 2 + ((frontBeamWidth - 4) * i) / (folds + 1);
      const y = i % 2 === 0 ? 34 : 66;
      pts.push(`L ${x.toFixed(1)} ${y}`);
    }
    pts.push(`L ${(frontBeamWidth - 2).toFixed(1)} 50`);
    return pts.join(' ');
  }, [frontBeamWidth]);

  const buildCurve = (msDur: number, peak: number) => {
    const pts: string[] = [];
    const maxPlotMs = 130;
    const maxPlotG = 140;
    for (let ms = 0; ms <= maxPlotMs; ms += 2) {
      const x = 250 + (ms / maxPlotMs) * 182;
      const g = ms <= msDur ? peak * Math.sin((ms / msDur) * Math.PI) : 0;
      const y = 178 - Math.min(1, g / maxPlotG) * 124;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const activeCurvePts = React.useMemo(() => buildCurve(totalCrashDurationMs, peakG), [totalCrashDurationMs, peakG]);
  const ghostCurvePts = React.useMemo(() => buildCurve(altMs, altPeakG), [altMs, altPeakG]);

  const curTimeMs = tUi * 1000;
  const curG = curTimeMs <= totalCrashDurationMs ? peakG * Math.sin((curTimeMs / totalCrashDurationMs) * Math.PI) : 0;
  const markerX = 250 + (Math.min(130, curTimeMs) / 130) * 182;
  const markerY = 178 - Math.min(1, curG / 140) * 124;

  return (
    <LabShell
      title="白车身「手风琴吸能」与碰撞冲击实验台"
      instruction="点击「开始慢动作碰撞」，直接对比同一张图上的实线与虚线：车头溃缩折叠像接鸡蛋时顺势收手，多撑 83 毫秒就把人体冲击砍掉 70%！"
      onReset={() => {
        setSpeedKmh(64);
        setCrumpleEnabled(true);
        resetCrash();
      }}
      stage={
        <svg viewBox="0 0 460 226" className="w-full h-auto block">
          {/* Left: Crash stage with accordion front beam & seated passenger */}
          <rect x="14" y="14" width="214" height="198" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="26" y="32" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            撞墙慢放 ({speedKmh} km/h)
          </text>
          <text x="26" y="46" fill={crumpleEnabled ? 'var(--cat-blue)' : 'var(--cat-red)'} fontSize="10" fontWeight="600">
            {crumpleEnabled ? '车头折叠吸能 · 乘员舱完好' : '无溃缩硬撞 · 冲击直砸车内!'}
          </text>

          {/* Rigid Wall */}
          <rect x="26" y="66" width="16" height="114" rx="2" fill="var(--foreground)" opacity="0.8" />
          <text x="34" y="61" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9">刚性墙</text>

          {/* Car BIW pinned at x=42 during crash */}
          <g transform={`translate(${42 + approachGap}, 82)`}>
            {/* Accordion front crumple beam */}
            <rect
              x={0}
              y="26"
              width={frontBeamWidth}
              height="48"
              rx="4"
              fill={crumpleEnabled ? 'var(--cat-blue)' : 'var(--cat-gray)'}
              fillOpacity="0.2"
              stroke={crumpleEnabled ? 'var(--cat-blue)' : 'var(--cat-gray)'}
              strokeWidth="2.2"
            />
            {crumpleEnabled && (
              <path d={accordionPath} fill="none" stroke="var(--cat-blue)" strokeWidth="2.2" strokeLinejoin="round" />
            )}

            {/* Rigid Safety Cage + Seated Passenger icon */}
            <g transform={`translate(${-curCrushPx}, 0)`}>
              <path
                d="M 52 22 L 72 2 H 136 L 154 22 V 76 H 52 Z"
                fill={cabinIntact ? 'var(--cat-orange)' : 'var(--cat-red)'}
                fillOpacity="0.16"
                stroke={cabinIntact ? 'var(--cat-orange)' : 'var(--cat-red)'}
                strokeWidth="2.6"
              />
              {/* Simple passenger silhouette + seatbelt */}
              <circle cx="96" cy="24" r="6.5" fill="var(--foreground)" opacity="0.85" />
              <path d="M 96 31 L 96 52 L 82 62" fill="none" stroke="var(--foreground)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
              <line x1="103" y1="30" x2="88" y2="54" stroke="var(--cat-blue)" strokeWidth="2.2" />
              <text x="122" y="48" textAnchor="middle" fill={peakG > 60 ? 'var(--cat-red)' : 'var(--cat-green)'} fontSize="10.5" fontWeight="700" className="tabular">
                {running || finished ? `${Math.round(curG || peakG)}G` : '乘员舱'}
              </text>
              <circle cx="136" cy="78" r="11" fill="var(--foreground)" />
            </g>

            {/* Front wheel */}
            <circle cx={Math.max(16, 32 - curCrushPx * 0.45)} cy="78" r="11" fill="var(--foreground)" />
          </g>

          <text x="121" y="198" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" className="tabular">
            {finished || running
              ? `前纵梁像手风琴压溃了 ${Math.round(curCrushPx * 1.4)} cm`
              : '蓝=折弯吸能车头 · 橙=硬钢保护笼'}
          </text>

          {/* Right: Dual-Curve Ghost Comparison G-t Chart */}
          <rect x="236" y="14" width="210" height="198" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="250" y="32" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            车内人承受的冲击力对比 (G)
          </text>
          <text x="250" y="46" fill="var(--muted-foreground)" fontSize="9.5">
            虚线 = {crumpleEnabled ? `无溃缩硬撞 (${altPeakG}G)` : `有溃缩吸能 (${altPeakG}G)`}
          </text>

          {/* Danger threshold 60G */}
          <line x1="250" y1="125" x2="434" y2="125" stroke="var(--cat-red)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="434" y="121" textAnchor="end" fill="var(--cat-red)" fontSize="9">
            人体高危红线 (~60G)
          </text>

          {/* Axes */}
          <line x1="250" y1="54" x2="250" y2="178" stroke="var(--faint-foreground)" strokeWidth="1.2" />
          <line x1="250" y1="178" x2="434" y2="178" stroke="var(--faint-foreground)" strokeWidth="1.2" />
          <text x="250" y="193" fill="var(--faint-foreground)" fontSize="9.5">撞击开始 0ms</text>
          <text x="434" y="193" textAnchor="end" fill="var(--faint-foreground)" fontSize="9.5">130 ms</text>

          {/* Ghost opposite mode curve */}
          <polyline
            points={ghostCurvePts}
            fill="none"
            stroke="var(--faint-foreground)"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            opacity="0.55"
          />
          {/* Active curve */}
          <polyline
            points={activeCurvePts}
            fill="none"
            stroke={peakG > 60 ? 'var(--cat-red)' : 'var(--cat-green)'}
            strokeWidth="2.6"
          />
          <circle cx={markerX} cy={markerY} r="4.5" fill="var(--foreground)" />

          <text x="342" y="206" textAnchor="middle" fill={peakG > 60 ? 'var(--cat-red)' : 'var(--cat-green)'} fontSize="10" fontWeight="600">
            {crumpleEnabled ? `时间拉长 3.6× → 峰值猛降到 ${peakG}G` : `仅 32ms 撞停 → 冲击高达 ${peakG}G!`}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[200px]">
              <LabSlider
                label="撞墙车速（碰撞测试常用 50–64 km/h）"
                value={speedKmh}
                min={30}
                max={80}
                step={2}
                unit="km/h"
                dotColor="var(--cat-orange)"
                onChange={(v) => {
                  setSpeedKmh(v);
                  resetCrash();
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={startCrash}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-[12.5px] font-medium hover:opacity-90 cursor-pointer"
              >
                {running ? '慢放撞击中…' : '开始慢动作碰撞'}
              </button>
              <button
                type="button"
                onClick={resetCrash}
                className="px-2.5 py-1.5 rounded-lg border text-[12.5px] text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              >
                复位
              </button>
            </div>
          </div>
          <LabSwitch
            label="启用车头溃缩吸能纵梁（像接鸡蛋顺势收手）"
            description="关闭模拟“铁皮巨厚撞不烂”的硬壳车，对比虚实两条曲线的高低差"
            checked={crumpleEnabled}
            onChange={(v) => {
              setCrumpleEnabled(v);
              resetCrash();
            }}
          />
        </div>
      }
      metrics={[
        { label: '刹车/撞停缓冲时间', value: `${totalCrashDurationMs}`, unit: 'ms', dotColor: 'var(--cat-blue)' },
        {
          label: '人承受的最高冲击',
          value: `${peakG}`,
          unit: 'G',
          sub: peakG > 60 ? '突破人体安全极限' : '处于气囊安全带可控区',
          dotColor: peakG > 60 ? 'var(--cat-red)' : 'var(--cat-green)',
        },
        { label: '车头压溃吸能距离', value: `${crushCm}`, unit: 'cm' },
        {
          label: '车内生存空间',
          value: cabinIntact ? '保持完整' : '严重危险',
          dotColor: cabinIntact ? 'var(--cat-green)' : 'var(--cat-red)',
        },
      ]}
      summary={
        crumpleEnabled ? (
          <span>
            就像空手接飞来的鸡蛋必须顺势往后缩手一样：车头纵梁折弯压溃把撞停时间拉长到{' '}
            <strong className="text-foreground tabular">{totalCrashDurationMs} ms</strong>，把原本高达{' '}
            <strong className="text-foreground tabular">{altPeakG} G</strong> 的致命尖峰硬生生削平到{' '}
            <strong className="text-foreground tabular">{peakG} G</strong>。车头撞烂是替人把冲击吃掉了。
          </span>
        ) : (
          <span>
            没有溃缩区的“硬壳车”就像用铁板硬接鸡蛋：整车在{' '}
            <strong className="text-foreground tabular">{totalCrashDurationMs} ms</strong> 内瞬间停死，车头看着没瘪，车内人的冲击却飙到{' '}
            <strong className="text-foreground tabular">{peakG} G</strong>（虚线吸能车身仅 {altPeakG} G）！
          </span>
        )
      }
    />
  );
};
