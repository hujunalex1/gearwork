import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSwitch } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

export const TurbochargerLab: React.FC = () => {
  const [rpm, setRpm] = useState(3200);
  const [targetBoost, setTargetBoost] = useState(1.1);
  const [intercoolerOn, setIntercoolerOn] = useState(true);
  const [phase, setPhase] = useState(0);
  const phaseRef = useRef(0);

  const spoolFactor = Math.min(1, Math.max(0.08, (rpm - 1100) / 1800));
  const actualBoost = Number((targetBoost * spoolFactor).toFixed(2));
  const wastegateOpen = rpm > 2600 && actualBoost >= targetBoost * 0.96;
  const turboRpm = Math.round(25000 + actualBoost * 95000);
  const compressedTempC = Math.round(32 + actualBoost * 92);
  const intakeTempC = intercoolerOn
    ? Math.round(32 + (compressedTempC - 32) * 0.24)
    : compressedTempC;
  const airDensityGain = (((1 + actualBoost) * (273 + 25)) / (273 + intakeTempC) - 1) * 100;

  useRafLoop((dt) => {
    const speed = 1.5 + (turboRpm / 140000) * 14;
    phaseRef.current = (phaseRef.current + dt * speed * 120) % 360;
    setPhase(phaseRef.current);
  });

  const flowOffset = -(phase * 0.8);
  // Number of visible oxygen dots entering cylinder directly reflects density gain!
  const oxygenDotCount = Math.max(3, Math.min(9, Math.round(4 + airDensityGain / 18)));

  const handleReset = () => {
    setRpm(3200);
    setTargetBoost(1.1);
    setIntercoolerOn(true);
  };

  return (
    <LabShell
      title="涡轮增压与中冷器实验台"
      instruction="把「发动机转速」拉低感受废气不够时的涡轮迟滞；再开关「中冷器」，直接看进气管道里空气分子如何从稀疏变密集。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 238" className="w-full h-auto block">
          {/* Engine exhaust source box */}
          <rect x="14" y="48" width="60" height="40" rx="6" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="1.6" />
          <text x="44" y="65" textAnchor="middle" fill="var(--foreground)" fontSize="10" fontWeight="600">气缸排出</text>
          <text x="44" y="79" textAnchor="middle" fill="var(--cat-orange)" fontSize="9.5">滚烫废气</text>

          {/* Exhaust path -> turbine */}
          <path d="M 74 68 H 146" stroke="var(--cat-orange)" strokeWidth="10" opacity="0.18" />
          <path
            d="M 74 68 H 146"
            stroke="var(--cat-orange)"
            strokeWidth="3.5"
            strokeDasharray="7 8"
            strokeDashoffset={flowOffset}
            strokeLinecap="round"
          />

          {/* Wastegate bypass with visible flapper door */}
          <path
            d="M 106 68 V 24 H 178 V 38"
            fill="none"
            stroke={wastegateOpen ? 'var(--cat-amber)' : 'var(--border)'}
            strokeWidth={wastegateOpen ? '3.5' : '1.8'}
            strokeDasharray={wastegateOpen ? '6 6' : undefined}
            strokeDashoffset={wastegateOpen ? flowOffset : 0}
          />
          {/* Flapper valve pivot */}
          <line
            x1="106"
            y1="54"
            x2={wastegateOpen ? 120 : 106}
            y2={wastegateOpen ? 46 : 38}
            stroke={wastegateOpen ? 'var(--cat-amber)' : 'var(--foreground)'}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect
            x="114"
            y="14"
            width="62"
            height="18"
            rx="4"
            fill="var(--card)"
            stroke={wastegateOpen ? 'var(--cat-amber)' : 'var(--border)'}
          />
          <text
            x="145"
            y="26"
            textAnchor="middle"
            fill={wastegateOpen ? 'var(--cat-amber)' : 'var(--muted-foreground)'}
            fontSize="9.5"
            fontWeight="600"
          >
            {wastegateOpen ? '泄压门已开' : '泄压门关闭'}
          </text>

          {/* Center rigid shaft connecting both wheels */}
          <line x1="176" y1="68" x2="290" y2="68" stroke="var(--foreground)" strokeWidth="6" />
          <text x="233" y="56" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9.5" fontWeight="600">
            一根硬轴死连
          </text>

          {/* Turbine wheel (hot side) */}
          <g transform={`translate(176, 68) rotate(${phase})`}>
            <circle r="29" fill="var(--card)" stroke="var(--cat-orange)" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line
                key={a}
                x1="0"
                y1="0"
                x2={Math.cos((a * Math.PI) / 180) * 24}
                y2={Math.sin((a * Math.PI) / 180) * 24}
                stroke="var(--cat-orange)"
                strokeWidth="2.8"
              />
            ))}
            <circle r="4.5" fill="var(--foreground)" />
          </g>
          <text x="176" y="112" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            ① 废气吹转风车
          </text>

          {/* Compressor wheel (cold side) */}
          <g transform={`translate(290, 68) rotate(${phase})`}>
            <circle r="29" fill="var(--card)" stroke="var(--cat-blue)" strokeWidth="2.5" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line
                key={a}
                x1="0"
                y1="0"
                x2={Math.cos((a * Math.PI) / 180) * 24}
                y2={Math.sin((a * Math.PI) / 180) * 24}
                stroke="var(--cat-blue)"
                strokeWidth="2.8"
              />
            ))}
            <circle r="4.5" fill="var(--foreground)" />
          </g>
          <text x="290" y="112" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            ② 同轴鼓风机压气
          </text>

          {/* Fresh air in */}
          <path d="M 442 68 H 320" stroke="var(--cat-blue)" strokeWidth="4" strokeDasharray="7 9" strokeDashoffset={flowOffset} strokeLinecap="round" />
          <text x="440" y="52" textAnchor="end" fill="var(--cat-blue)" fontSize="10.5" fontWeight="600">
            吸入常温空气 25°C
          </text>

          {/* Compressed hot air pipe -> Intercooler */}
          <path
            d="M 314 86 L 340 112 V 172 H 264"
            fill="none"
            stroke="var(--cat-red)"
            strokeWidth="4.5"
            strokeDasharray="7 8"
            strokeDashoffset={flowOffset}
            strokeLinejoin="round"
          />
          <text x="348" y="142" fill="var(--cat-red)" fontSize="10.5" fontWeight="600" className="tabular">
            被压热至 {compressedTempC}°C
          </text>
          <text x="348" y="156" fill="var(--muted-foreground)" fontSize="9.5">
            (受热膨胀·空气变稀)
          </text>

          {/* Intercooler */}
          <rect
            x="160"
            y="144"
            width="104"
            height="56"
            rx="8"
            fill="var(--card)"
            stroke={intercoolerOn ? 'var(--cat-teal)' : 'var(--border)'}
            strokeWidth="2"
            strokeDasharray={intercoolerOn ? undefined : '5 4'}
          />
          {intercoolerOn && (
            <g stroke="var(--cat-teal)" strokeWidth="1.4" opacity="0.45">
              {[174, 190, 206, 222, 238, 250].map((x) => (
                <line key={x} x1={x} y1="152" x2={x} y2="192" />
              ))}
            </g>
          )}
          <text x="212" y="168" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="600">
            ③ {intercoolerOn ? '中冷器降温' : '未降温直通'}
          </text>
          <text x="212" y="185" textAnchor="middle" fill={intercoolerOn ? 'var(--cat-teal)' : 'var(--cat-red)'} fontSize="10" className="tabular">
            {intercoolerOn ? `降至 ${intakeTempC}°C 变密` : `仍高达 ${intakeTempC}°C`}
          </text>

          {/* Cooled dense oxygen dots flowing into intake manifold */}
          <path
            d="M 160 172 H 92"
            fill="none"
            stroke={intercoolerOn ? 'var(--cat-teal)' : 'var(--cat-red)'}
            strokeWidth="12"
            opacity="0.16"
          />
          {Array.from({ length: oxygenDotCount }).map((_, idx) => {
            const x = 156 - (((phase * 0.4 + idx * (64 / oxygenDotCount)) % 64));
            const y = 172 + (idx % 2 === 0 ? -3 : 3);
            return (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r="2.6"
                fill={intercoolerOn ? 'var(--cat-teal)' : 'var(--cat-red)'}
              />
            );
          })}

          {/* Cylinder Intake Box */}
          <rect x="14" y="144" width="78" height="56" rx="6" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.8" />
          <text x="53" y="165" textAnchor="middle" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            ④ 塞进气缸
          </text>
          <text x="53" y="182" textAnchor="middle" fill={intercoolerOn ? 'var(--cat-teal)' : 'var(--cat-red)'} fontSize="10.5" fontWeight="600" className="tabular">
            氧气 +{Math.max(0, airDensityGain).toFixed(0)}%
          </text>

          <text x="230" y="224" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10.5">
            {intercoolerOn
              ? '看左下管道里的青色圆点：降温后空气冷缩变密，同样空间塞进了更多氧气分子'
              : '看左下管道里的红色圆点：滚烫空气膨胀稀疏，少塞进了一大截氧气'}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <LabSlider
              label="发动机转速（决定废气吹力多强）"
              value={rpm}
              min={800}
              max={6000}
              step={100}
              unit="RPM"
              dotColor="var(--cat-orange)"
              onChange={setRpm}
            />
            <LabSlider
              label="设定最高增压值（额外多压入几倍气压）"
              value={targetBoost}
              min={0.3}
              max={1.8}
              step={0.1}
              formatValue={(v) => `+${v.toFixed(1)} bar`}
              dotColor="var(--cat-blue)"
              onChange={setTargetBoost}
            />
          </div>
          <LabSwitch
            label="开启中冷器（给压热的空气冲凉）"
            description="打气筒打气会烫手，空气被压热后会膨胀变稀；降温后才能塞进更多氧气"
            checked={intercoolerOn}
            onChange={setIntercoolerOn}
          />
        </div>
      }
      metrics={[
        {
          label: '实际增压压力',
          value: `+${actualBoost.toFixed(2)}`,
          unit: 'bar',
          sub: rpm < 1800 ? '废气太弱（涡轮迟滞）' : wastegateOpen ? '泄压门自动稳压' : '正在快速起压',
          dotColor: 'var(--cat-blue)',
        },
        {
          label: '风车叶轮转速',
          value: `${(turboRpm / 10000).toFixed(1)}`,
          unit: '万转/分',
          dotColor: 'var(--cat-orange)',
        },
        {
          label: '进入气缸的温度',
          value: `${intakeTempC}`,
          unit: '°C',
          sub: `刚压完时高达 ${compressedTempC}°C`,
          dotColor: intercoolerOn ? 'var(--cat-teal)' : 'var(--cat-red)',
        },
        {
          label: '多塞进的氧气量',
          value: `+${Math.max(0, airDensityGain).toFixed(0)}`,
          unit: '%',
          sub: '相比自然吸气',
          dotColor: 'var(--cat-green)',
        },
      ]}
      summary={
        <span>
          {rpm < 1700
            ? `转速只有 ${rpm} RPM 时废气吹力太弱，风车还没转起来（只增压了 +${actualBoost.toFixed(2)} bar），踩油门会慢半拍——这就是「涡轮迟滞」。`
            : intercoolerOn
              ? `中冷器把被压烫的 ${compressedTempC}°C 空气降到 ${intakeTempC}°C，空气冷缩变密，让气缸净多吞下约 ${Math.max(0, airDensityGain).toFixed(0)}% 氧气，小排量也能爆出大马力。`
              : `关掉中冷器后，${compressedTempC}°C 的热空气直接灌进气缸，热胀冷缩让氧气密度白白损失一大截，还容易把汽油提前烤燃（爆震）。`}
        </span>
      }
    />
  );
};
