import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSegmentedControl, LabSwitch } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

type RoadSurface = 'dry' | 'wet' | 'ice';

const SURFACE_MU: Record<RoadSurface, { label: string; peakMu: number; lockedMu: number; color: string }> = {
  dry: { label: '干燥沥青', peakMu: 0.92, lockedMu: 0.68, color: 'var(--cat-green)' },
  wet: { label: '湿滑雨地', peakMu: 0.56, lockedMu: 0.34, color: 'var(--cat-blue)' },
  ice: { label: '结冰路面', peakMu: 0.24, lockedMu: 0.11, color: 'var(--cat-teal)' },
};

export const BrakingAbsLab: React.FC = () => {
  const [surface, setSurface] = useState<RoadSurface>('wet');
  const [absOn, setAbsOn] = useState(true);
  const [braking, setBraking] = useState(false);

  const simRef = useRef({
    speedKmh: 80,
    distanceM: 0,
    wheelAngle: 0,
    roadOffset: 0,
    slipPct: 0,
    pulseClock: 0,
    discTempC: 45,
  });

  const [ui, setUi] = useState({
    speedKmh: 80,
    distanceM: 0,
    wheelAngle: 0,
    roadOffset: 0,
    slipPct: 0,
    caliperPulse: false,
    discTempC: 45,
    finished: false,
  });

  const muCfg = SURFACE_MU[surface];

  const muAtSlip = (slip: number, peakMu: number, lockedMu: number) => {
    const s = Math.max(0, Math.min(100, slip));
    if (s <= 18) {
      return peakMu * Math.sin((s / 18) * (Math.PI / 2));
    }
    const drop = (s - 18) / 82;
    return peakMu - (peakMu - lockedMu) * Math.pow(drop, 0.7);
  };

  useRafLoop((dt) => {
    const s = simRef.current;
    if (!braking) {
      s.wheelAngle = (s.wheelAngle + dt * 380) % 360;
      s.roadOffset = (s.roadOffset + dt * 160) % 32;
      s.discTempC = Math.max(40, s.discTempC - dt * 8);
      setUi((prev) => ({
        ...prev,
        wheelAngle: s.wheelAngle,
        roadOffset: s.roadOffset,
        discTempC: Math.round(s.discTempC),
      }));
      return;
    }

    if (s.speedKmh <= 0.5) {
      setUi((prev) => ({ ...prev, speedKmh: 0, slipPct: 0, finished: true }));
      return;
    }

    s.pulseClock += dt;
    let slip = 0;
    let pulsing = false;
    if (absOn) {
      pulsing = Math.sin(s.pulseClock * 26) > 0;
      slip = 17 + 4 * Math.sin(s.pulseClock * 26);
    } else {
      slip = Math.min(100, s.slipPct + dt * 320);
    }
    s.slipPct = slip;

    const mu = muAtSlip(slip, muCfg.peakMu, muCfg.lockedMu);
    const decelMs2 = mu * 9.81;
    const vMs = s.speedKmh / 3.6;
    const nextV = Math.max(0, vMs - decelMs2 * dt);
    s.distanceM += ((vMs + nextV) / 2) * dt;
    s.speedKmh = nextV * 3.6;

    const wheelSpeedFactor = Math.max(0, 1 - slip / 100);
    s.wheelAngle = (s.wheelAngle + dt * nextV * 24 * wheelSpeedFactor) % 360;
    s.roadOffset = (s.roadOffset + dt * nextV * 9) % 32;
    s.discTempC = Math.min(480, s.discTempC + dt * decelMs2 * 12);

    setUi({
      speedKmh: Number(s.speedKmh.toFixed(1)),
      distanceM: Number(s.distanceM.toFixed(1)),
      wheelAngle: s.wheelAngle,
      roadOffset: s.roadOffset,
      slipPct: Math.round(slip),
      caliperPulse: pulsing,
      discTempC: Math.round(s.discTempC),
      finished: s.speedKmh <= 0.5,
    });
  });

  const triggerBrake = () => {
    simRef.current = {
      speedKmh: 80,
      distanceM: 0,
      wheelAngle: simRef.current.wheelAngle,
      roadOffset: simRef.current.roadOffset,
      slipPct: 0,
      pulseClock: 0,
      discTempC: 45,
    };
    setBraking(true);
  };

  const resetAll = () => {
    setBraking(false);
    simRef.current = {
      speedKmh: 80,
      distanceM: 0,
      wheelAngle: 0,
      roadOffset: 0,
      slipPct: 0,
      pulseClock: 0,
      discTempC: 45,
    };
    setUi({
      speedKmh: 80,
      distanceM: 0,
      wheelAngle: 0,
      roadOffset: 0,
      slipPct: 0,
      caliperPulse: false,
      discTempC: 45,
      finished: false,
    });
  };

  const muCurvePts = React.useMemo(() => {
    const pts: string[] = [];
    for (let s = 0; s <= 100; s += 4) {
      const x = 232 + (s / 100) * 196;
      const mu = muAtSlip(s, muCfg.peakMu, muCfg.lockedMu);
      const y = 178 - mu * 114;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [muCfg]);

  const curMu = muAtSlip(ui.slipPct, muCfg.peakMu, muCfg.lockedMu);
  const dotX = 232 + (ui.slipPct / 100) * 196;
  const dotY = 178 - curMu * 114;
  const locked = braking && !ui.finished && ui.slipPct >= 95;

  return (
    <LabShell
      title="液压制动与 ABS「高频点刹」实验台"
      instruction="选湿滑或冰雪路面点「80 km/h 急刹车」，对比关闭 ABS 时轮胎彻底停转拖出黑印、以及开启 ABS 时卡钳每秒十多次「夹→松」保抓地的区别。"
      onReset={() => {
        setSurface('wet');
        setAbsOn(true);
        resetAll();
      }}
      stage={
        <svg viewBox="0 0 460 226" className="w-full h-auto block">
          {/* Left: Wheel + Brake disc + Caliper + Moving Road + Skid marks */}
          <rect x="14" y="14" width="194" height="198" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="26" y="32" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            车轮与刹车卡钳实时状态
          </text>
          <text
            x="26"
            y="48"
            fill={locked ? 'var(--cat-red)' : braking ? 'var(--cat-teal)' : 'var(--muted-foreground)'}
            fontSize="10"
            fontWeight="600"
          >
            {!braking
              ? '匀速行驶中，未踩刹车'
              : ui.finished
                ? `已完全刹停！总距离 ${ui.distanceM} m`
                : absOn
                  ? ui.caliperPulse
                    ? 'ABS 点刹：瞬间松油防抱死'
                    : 'ABS 点刹：全力夹紧减速'
                  : '油压死锁！轮子彻底停转打滑'}
          </text>

          {/* Hydraulic line */}
          <path
            d="M 26 116 H 136"
            stroke={braking ? (absOn && ui.caliperPulse ? 'var(--cat-teal)' : 'var(--cat-blue)') : 'var(--border)'}
            strokeWidth={braking ? (absOn && ui.caliperPulse ? '2.5' : '5') : '2.5'}
          />

          {/* Rotating Tire & Ventilated Rotor */}
          <g transform={`translate(116, 116) rotate(${ui.wheelAngle})`}>
            <circle r="50" fill="var(--muted)" stroke={locked ? 'var(--cat-red)' : 'var(--foreground)'} strokeWidth="3.2" />
            <circle
              r="32"
              fill="var(--card)"
              stroke={ui.discTempC > 140 ? 'var(--cat-orange)' : 'var(--faint-foreground)'}
              strokeWidth="4.5"
            />
            {[0, 90, 180, 270].map((a) => (
              <line
                key={a}
                x1="0"
                y1="0"
                x2={Math.cos((a * Math.PI) / 180) * 46}
                y2={Math.sin((a * Math.PI) / 180) * 46}
                stroke="var(--faint-foreground)"
                strokeWidth="2"
              />
            ))}
          </g>

          {/* Brake Caliper visibly pulsing */}
          <rect
            x={braking && !(absOn && ui.caliperPulse) ? 136 : 140}
            y="90"
            width="28"
            height="52"
            rx="6"
            fill={braking ? (absOn && ui.caliperPulse ? 'var(--cat-teal)' : 'var(--cat-red)') : 'var(--muted)'}
            fillOpacity="0.88"
            stroke="var(--foreground)"
            strokeWidth="1.6"
          />

          {/* Moving road strip under tire */}
          <line
            x1="24"
            y1="168"
            x2="198"
            y2="168"
            stroke="var(--faint-foreground)"
            strokeWidth="2"
            strokeDasharray="12 10"
            strokeDashoffset={ui.roadOffset}
          />
          {/* Dark/Red SKID MARK streaking behind tire when locked! */}
          {locked && (
            <line
              x1="24"
              y1="168"
              x2="116"
              y2="168"
              stroke="var(--cat-red)"
              strokeWidth="5"
              opacity="0.7"
              strokeLinecap="round"
            />
          )}

          <text
            x="111"
            y="196"
            textAnchor="middle"
            fill={locked ? 'var(--cat-red)' : 'var(--muted-foreground)'}
            fontSize="10.5"
            fontWeight={locked ? '700' : '400'}
            className="tabular"
          >
            {locked ? '轮胎抱死拖出胎印 · 方向盘彻底失灵!' : `车速 ${ui.speedKmh} km/h · 刹车盘 ${ui.discTempC}°C`}
          </text>

          {/* Right: First-Principles Grip vs Lockup Curve */}
          <rect x="218" y="14" width="228" height="198" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="232" y="32" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            抓地力为什么在 18% 最强？
          </text>

          {/* Optimal 15-22% grip peak band */}
          <rect x="260" y="54" width="22" height="124" fill="var(--cat-green)" opacity="0.16" />
          <text x="271" y="48" textAnchor="middle" fill="var(--cat-green)" fontSize="9.5" fontWeight="700">
            抓地山峰
          </text>

          {/* Axes */}
          <line x1="232" y1="54" x2="232" y2="178" stroke="var(--faint-foreground)" strokeWidth="1.2" />
          <line x1="232" y1="178" x2="432" y2="178" stroke="var(--faint-foreground)" strokeWidth="1.2" />
          <text x="236" y="64" fill="var(--faint-foreground)" fontSize="9">抓地力高 ↑</text>
          <text x="232" y="193" fill="var(--faint-foreground)" fontSize="9.5">0% 正常滚</text>
          <text x="432" y="193" textAnchor="end" fill="var(--cat-red)" fontSize="9.5">100% 完全刹死</text>

          <polyline points={muCurvePts} fill="none" stroke={muCfg.color} strokeWidth="2.5" />
          <circle
            cx={dotX}
            cy={dotY}
            r="5.5"
            fill={locked ? 'var(--cat-red)' : 'var(--cat-teal)'}
            stroke="var(--card)"
            strokeWidth="1.5"
          />
          <text x="332" y="206" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5">
            完全刹死反而滑下山坡，抓地力大跌！
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LabSegmentedControl
              label="模拟路面"
              value={surface}
              onChange={(v) => {
                setSurface(v);
                resetAll();
              }}
              options={[
                { value: 'dry', label: '干燥沥青' },
                { value: 'wet', label: '湿滑雨地' },
                { value: 'ice', label: '结冰路面' },
              ]}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={triggerBrake}
                className="px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-[12.5px] font-medium hover:opacity-90 cursor-pointer"
              >
                {braking ? '重新测试 80→0' : '80 km/h 急刹车'}
              </button>
              {braking && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-2.5 py-1.5 rounded-lg border text-[12.5px] text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                >
                  松开刹车
                </button>
              )}
            </div>
          </div>
          <LabSwitch
            label="开启 ABS 防抱死点刹"
            description="每秒自动「夹紧→松开」十多次，把车轮留在最抓地的 18% 山峰处，边急刹边能打方向避险"
            checked={absOn}
            onChange={(v) => {
              setAbsOn(v);
              resetAll();
            }}
          />
        </div>
      }
      metrics={[
        { label: '当前车速', value: `${ui.speedKmh}`, unit: 'km/h', dotColor: 'var(--cat-blue)' },
        { label: '已滑行刹车距离', value: `${ui.distanceM}`, unit: 'm', dotColor: 'var(--cat-orange)' },
        {
          label: '车轮打滑(滑移率)',
          value: `${ui.slipPct}`,
          unit: '%',
          sub: locked ? '100% 抱死拖滑' : braking ? '稳锁抓地山峰' : '正常滚动',
          dotColor: locked ? 'var(--cat-red)' : 'var(--cat-green)',
        },
        {
          label: '急刹时能否拐弯躲避',
          value: locked ? '不能 (直滑失控)' : '可以正常转向',
          dotColor: locked ? 'var(--cat-red)' : 'var(--cat-teal)',
        },
      ]}
      summary={
        <span>
          {!braking
            ? `点击「80 km/h 急刹车」，观察为什么把轮子彻底刹死（100% 滑移）反而比留一点点滚动（18%）停得更远、还完全失去转向能力。`
            : absOn
              ? `ABS 正像超级老司机一样每秒高频点刹十余次，把红点死死钉在「抓地山峰」（约 ${ui.slipPct}%），不仅刹得短（${ui.distanceM} m），你还可以边踩死刹车边打方向绕开障碍。`
              : `关闭 ABS 后轮子瞬间抱死停转，在路面拖出长长胎印，抓地力从山峰暴跌到谷底（制动距离拉长到 ${ui.distanceM} m），而且此时怎么打方向盘车子都只会直着滑出去！`}
        </span>
      }
    />
  );
};
