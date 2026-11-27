import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

export const EvPowertrainLab: React.FC = () => {
  const [pedal, setPedal] = useState(55); // -100 (regen) .. +100 (accel)
  const [slope, setSlope] = useState(0); // -10 .. +10 deg
  const [phase, setPhase] = useState(0);
  const phaseRef = useRef(0);

  const isRegen = pedal < -3;
  const isIdle = Math.abs(pedal) <= 3;

  const powerKw = Math.round(pedal * 1.65 - slope * 2.2);
  const batteryVoltage = 400;
  const dcCurrent = Math.round((powerKw * 1000) / batteryVoltage);
  const motorRpm = isIdle ? 1200 : Math.max(400, Math.round(2800 + pedal * 42));
  const freqHz = Math.round((motorRpm / 60) * 4);
  const efficiency = isRegen ? 88 : 94;

  useRafLoop((dt) => {
    const dir = isRegen ? -1 : 1;
    const speed = isIdle ? 0.5 : 1.5 + Math.abs(pedal) * 0.04;
    phaseRef.current = (phaseRef.current + dt * speed * 140 * dir + 360) % 360;
    setPhase(phaseRef.current);
  });

  const flowDashOffset = isIdle ? 0 : -(phase * 0.9);
  const acWavePath = React.useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 68; x += 2) {
      const amp = 5 + Math.min(9, Math.abs(pedal) * 0.09);
      const y = 100 - Math.sin((x / 68) * Math.PI * 3 + (phase * Math.PI) / 180) * amp;
      pts.push(`${176 + x},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [pedal, phase]);

  // Active stator coil index to visually show the ROTATING MAGNETIC FIELD pulling the N/S rotor
  const activeCoilIdx = Math.floor((((phase + 360) % 360) / 60)) % 6;

  const handleReset = () => {
    setPedal(55);
    setSlope(0);
  };

  return (
    <LabShell
      title="新能源三电与双向能量流实验台"
      instruction="向右拖动看「电池供电 → 旋转磁场拉着磁铁转」；向左拖进负区看「松油门/刹车 → 车轮倒拖发电充回电池」。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 222" className="w-full h-auto block">
          {/* Top clear direction banner */}
          <text
            x="230"
            y="24"
            textAnchor="middle"
            fill={isRegen ? 'var(--cat-teal)' : isIdle ? 'var(--muted-foreground)' : 'var(--cat-orange)'}
            fontSize="12"
            fontWeight="700"
          >
            {isRegen
              ? '◀ ◀ 动能回收发电中：车轮倒拖电机，把动能变回电充进电池'
              : isIdle
                ? '滑行待机：几乎不耗电'
                : '▶ ▶ 加速驱动中：电池直流 → 变成旋转磁力波 → 拉着转子飞转'}
          </text>

          {/* Battery Pack */}
          <rect
            x="18"
            y="46"
            width="106"
            height="108"
            rx="10"
            fill="var(--card)"
            stroke={isRegen ? 'var(--cat-teal)' : 'var(--cat-green)'}
            strokeWidth="2.2"
          />
          <text x="71" y="68" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="600">
            ① 动力电池
          </text>
          <text x="71" y="84" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" className="tabular">
            400 V 直流电
          </text>
          <rect x="31" y="94" width="80" height="16" rx="4" fill="var(--muted)" />
          <rect
            x="33"
            y="96"
            width={isRegen ? 66 : 54}
            height="12"
            rx="3"
            fill={isRegen ? 'var(--cat-teal)' : 'var(--cat-green)'}
          />
          <text
            x="71"
            y="134"
            textAnchor="middle"
            fill={isRegen ? 'var(--cat-teal)' : isIdle ? 'var(--muted-foreground)' : 'var(--cat-green)'}
            fontSize="10.5"
            fontWeight="600"
          >
            {isRegen ? '◀ 正在回充' : isIdle ? '待机省电' : '正在供电 ▶'}
          </text>

          {/* DC Bus wire */}
          <line
            x1="124"
            y1="100"
            x2="168"
            y2="100"
            stroke={isRegen ? 'var(--cat-teal)' : 'var(--cat-orange)'}
            strokeWidth={isIdle ? '2.5' : '4.5'}
            strokeDasharray={isIdle ? undefined : '7 7'}
            strokeDashoffset={flowDashOffset}
          />

          {/* Inverter */}
          <rect
            x="168"
            y="46"
            width="86"
            height="108"
            rx="10"
            fill="var(--card)"
            stroke="var(--cat-purple)"
            strokeWidth="2.2"
          />
          <text x="211" y="68" textAnchor="middle" fill="var(--foreground)" fontSize="12" fontWeight="600">
            ② 逆变器
          </text>
          <polyline points={acWavePath} fill="none" stroke="var(--cat-purple)" strokeWidth="2.2" />
          <text x="211" y="132" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5" className="tabular">
            {freqHz} Hz 交流波
          </text>
          <text x="211" y="145" textAnchor="middle" fill="var(--faint-foreground)" fontSize="9">
            (频率越快车越快)
          </text>

          {/* 3-phase AC wires */}
          <g
            stroke={isRegen ? 'var(--cat-teal)' : 'var(--cat-blue)'}
            strokeWidth={isIdle ? '2' : '3'}
            strokeDasharray={isIdle ? undefined : '6 6'}
            strokeDashoffset={flowDashOffset}
          >
            <line x1="254" y1="84" x2="294" y2="84" />
            <line x1="254" y1="100" x2="294" y2="100" />
            <line x1="254" y1="116" x2="294" y2="116" />
          </g>

          {/* PMSM Motor with sequentially pulsing stator coils + labeled N/S magnet rotor */}
          <g transform="translate(338, 100)">
            <circle r="44" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.4" />
            {/* 6 Stator coils lighting up as a rotating magnetic wave */}
            {[0, 60, 120, 180, 240, 300].map((a, idx) => {
              const isPulling = idx === activeCoilIdx || idx === (activeCoilIdx + 3) % 6;
              return (
                <circle
                  key={a}
                  cx={Math.cos((a * Math.PI) / 180) * 35}
                  cy={Math.sin((a * Math.PI) / 180) * 35}
                  r={isPulling ? 5.5 : 3.5}
                  fill={isPulling ? 'var(--cat-orange)' : 'var(--cat-purple)'}
                  opacity={isPulling ? 0.95 : 0.35}
                />
              );
            })}
            {/* Permanent Magnet Rotor with visible N / S poles */}
            <g transform={`rotate(${phase})`}>
              <circle r="24" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.8" />
              <rect x="-20" y="-7" width="20" height="14" rx="2" fill="var(--cat-orange)" opacity="0.85" />
              <rect x="0" y="-7" width="20" height="14" rx="2" fill="var(--cat-blue)" opacity="0.85" />
              <text x="-10" y="3.5" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">N</text>
              <text x="10" y="3.5" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">S</text>
            </g>
          </g>
          <text x="338" y="162" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="600">
            ③ 磁场拉动永磁转子
          </text>

          {/* Wheel link + mini road slope preview */}
          <line x1="382" y1="100" x2="408" y2="100" stroke="var(--foreground)" strokeWidth="4.5" />
          <g transform={`translate(426, 100) rotate(${phase})`}>
            <circle r="20" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="2.8" />
            <line x1="-16" y1="0" x2="16" y2="0" stroke="var(--foreground)" strokeWidth="2" />
            <line x1="0" y1="-16" x2="0" y2="16" stroke="var(--foreground)" strokeWidth="2" />
          </g>
          <text x="426" y="135" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
            车轮
          </text>

          {/* Road slope bar at bottom */}
          <g transform="translate(230, 198)">
            <line
              x1="-140"
              y1={slope * 1.4}
              x2="140"
              y2={-slope * 1.4}
              stroke="var(--border)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text x="0" y="14" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
              {slope > 0 ? `正在爬 ${slope}° 上坡（需要额外克服重力）` : slope < 0 ? `正在下 ${Math.abs(slope)}° 坡（重力帮车往前溜，适合多回收电量）` : '平直路面行驶'}
            </text>
          </g>
        </svg>
      }
      controls={
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <LabSlider
            label="右脚踏板（左回收 / 右加速）"
            value={pedal}
            min={-100}
            max={100}
            step={5}
            formatValue={(v) => (v < 0 ? `回收 ${Math.abs(v)}%` : v === 0 ? '滑行 0%' : `加速 ${v}%`)}
            dotColor={isRegen ? 'var(--cat-teal)' : 'var(--cat-orange)'}
            onChange={setPedal}
          />
          <LabSlider
            label="路面坡度（上坡费电 / 下坡回充）"
            value={slope}
            min={-10}
            max={10}
            step={1}
            formatValue={(v) => (v > 0 ? `上坡 +${v}°` : v < 0 ? `下坡 ${v}°` : '平路 0°')}
            dotColor="var(--cat-purple)"
            onChange={setSlope}
          />
        </div>
      }
      metrics={[
        {
          label: isRegen ? '回收充电功率' : '驱动输出功率',
          value: `${powerKw > 0 ? '+' : ''}${powerKw}`,
          unit: 'kW',
          dotColor: isRegen ? 'var(--cat-teal)' : 'var(--cat-orange)',
        },
        {
          label: '电池电流方向',
          value: `${dcCurrent > 0 ? '+' : ''}${dcCurrent}`,
          unit: 'A',
          sub: dcCurrent < 0 ? '电流倒灌回电池' : '电池对外供电',
          dotColor: 'var(--cat-green)',
        },
        {
          label: '磁场旋转频率',
          value: `${freqHz}`,
          unit: 'Hz',
          sub: '逆变器直接定车速',
          dotColor: 'var(--cat-purple)',
        },
        {
          label: '电能利用率',
          value: `${efficiency}`,
          unit: '%',
          sub: '燃油机仅约 38%',
          dotColor: 'var(--cat-blue)',
        },
      ]}
      summary={
        <span>
          {isRegen
            ? `松开电门或下坡时，车轮反过来拽着带 N/S 磁铁的转子切割线圈发电，以 ${Math.abs(powerKw)} kW 功率反向充进电池，同时产生顺滑的电磁减速感。`
            : `外圈线圈按 ${freqHz} Hz 依次通电形成「旋转磁场」，牢牢吸住里面的 N/S 永磁转子一起旋转，一踩踏板零延迟输出 ${powerKw} kW 推力。`}
        </span>
      }
    />
  );
};
