import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSwitch } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';

type FrameId = '0x080' | '0x120' | '0x3A0';

interface CanMessage {
  id: FrameId;
  sender: string;
  target: string;
  desc: string;
  bits: number[];
  color: string;
}

const CAN_FRAMES: Record<FrameId, CanMessage> = {
  '0x080': {
    id: '0x080',
    sender: 'ABS/ESP 刹车电脑',
    target: '发动机 & 仪表',
    desc: '急刹车介入（最高优先：请求立刻收油防打滑）',
    bits: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    color: 'var(--cat-red)',
  },
  '0x120': {
    id: '0x120',
    sender: '发动机电脑 ECU',
    target: '变速箱 & 仪表',
    desc: '深踩油门 78%，转速 3400 转',
    bits: [0, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    color: 'var(--cat-orange)',
  },
  '0x3A0': {
    id: '0x3A0',
    sender: '车身 BCM 电脑',
    target: '组合仪表',
    desc: '打左转向灯闪一下（低优先）',
    bits: [0, 0, 1, 1, 1, 0, 1, 0, 0, 0],
    color: 'var(--cat-blue)',
  },
};

export const CanBusEcuLab: React.FC = () => {
  const [activeId, setActiveId] = useState<FrameId>('0x080');
  const [emiNoise, setEmiNoise] = useState(false);
  const [arbitrating, setArbitrating] = useState(false);
  const [packetPos, setPacketPos] = useState(0);
  const [noiseTick, setNoiseTick] = useState(0);
  const posRef = useRef(0);
  const tickRef = useRef(0);

  const frame = CAN_FRAMES[activeId];

  useRafLoop((dt) => {
    posRef.current = (posRef.current + dt * 130) % 332;
    setPacketPos(posRef.current);
    if (emiNoise) {
      tickRef.current += dt * 9;
      setNoiseTick(Math.floor(tickRef.current));
    }
  });

  const triggerArbitration = () => {
    setActiveId('0x080');
    setArbitrating(true);
  };

  const { pathH, pathL, pathDiff } = React.useMemo(() => {
    const ptsH: string[] = [];
    const ptsL: string[] = [];
    const ptsD: string[] = [];

    const bits = frame.bits;
    const xStart = 32;
    const width = 396;
    const step = width / bits.length;

    bits.forEach((bit, idx) => {
      const x0 = xStart + idx * step;
      const x1 = x0 + step;
      const noiseV = emiNoise
        ? Math.sin(idx * 2.1 + noiseTick * 0.9) * 0.75 + Math.cos(idx * 3.4 - noiseTick * 0.6) * 0.45
        : 0;
      const vH = (bit === 0 ? 3.5 : 2.5) + noiseV;
      const vL = (bit === 0 ? 1.5 : 2.5) + noiseV;
      const vDiff = vH - vL;

      const mapY = (v: number) => 194 - ((v + 0.5) / 5.5) * 48;
      const mapDiffY = (dv: number) => 232 - (dv / 2.6) * 18;

      ptsH.push(`${x0.toFixed(1)},${mapY(vH).toFixed(1)}`, `${x1.toFixed(1)},${mapY(vH).toFixed(1)}`);
      ptsL.push(`${x0.toFixed(1)},${mapY(vL).toFixed(1)}`, `${x1.toFixed(1)},${mapY(vL).toFixed(1)}`);
      ptsD.push(`${x0.toFixed(1)},${mapDiffY(vDiff).toFixed(1)}`, `${x1.toFixed(1)},${mapDiffY(vDiff).toFixed(1)}`);
    });

    return { pathH: ptsH.join(' '), pathL: ptsL.join(' '), pathDiff: ptsD.join(' ') };
  }, [frame, emiNoise, noiseTick]);

  const nodes = [
    { name: '发动机 ECU', idMatch: '0x120', x: 74 },
    { name: 'ABS / ESP', idMatch: '0x080', x: 178 },
    { name: '组合仪表', idMatch: 'rx', x: 282 },
    { name: '车身 BCM', idMatch: '0x3A0', x: 386 },
  ];

  const handleReset = () => {
    setActiveId('0x080');
    setEmiNoise(false);
    setArbitrating(false);
  };

  return (
    <LabShell
      title="车载 CAN 总线「双线抗干扰 + 紧急插队」实验台"
      instruction="打开「注入高压点火电磁干扰」看蓝橙两线同时剧烈乱晃时，相减后的绿色信号为何纹丝不动；再点「同时说话抢线」看急刹车怎么自动插队第一。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 252" className="w-full h-auto block">
          {/* Top: 4-ECU Bus Topology */}
          <rect x="14" y="10" width="432" height="102" rx="8" fill="var(--card)" stroke="var(--border)" />

          {/* Twisted pair backbone */}
          <line x1="34" y1="86" x2="426" y2="86" stroke="var(--cat-blue)" strokeWidth="2.5" />
          <line x1="34" y1="94" x2="426" y2="94" stroke="var(--cat-orange)" strokeWidth="2.5" />
          <rect x="26" y="82" width="8" height="16" rx="2" fill="var(--foreground)" />
          <rect x="426" y="82" width="8" height="16" rx="2" fill="var(--foreground)" />
          <text x="30" y="76" textAnchor="middle" fill="var(--faint-foreground)" fontSize="8.5">120Ω</text>
          <text x="430" y="76" textAnchor="middle" fill="var(--faint-foreground)" fontSize="8.5">120Ω</text>

          {nodes.map((n) => {
            const isSender = n.idMatch === activeId;
            const isYielding = arbitrating && n.idMatch === '0x3A0';
            return (
              <g key={n.name}>
                <line x1={n.x} y1="62" x2={n.x} y2="86" stroke="var(--border)" strokeWidth="2" />
                <rect
                  x={n.x - 42}
                  y="28"
                  width="84"
                  height="34"
                  rx="6"
                  fill={isSender ? frame.color : 'var(--sunken)'}
                  fillOpacity={isSender ? 0.16 : 1}
                  stroke={isSender ? frame.color : isYielding ? 'var(--cat-amber)' : 'var(--border)'}
                  strokeWidth={isSender || isYielding ? '2' : '1.4'}
                  strokeDasharray={isYielding ? '4 3' : undefined}
                />
                <text x={n.x} y="49" textAnchor="middle" fill="var(--foreground)" fontSize="11" fontWeight="600">
                  {n.name}
                </text>
                {arbitrating && isSender && (
                  <text x={n.x} y="22" textAnchor="middle" fill="var(--cat-green)" fontSize="9.5" fontWeight="700">
                    ✓ 紧急优先胜出
                  </text>
                )}
                {isYielding && (
                  <text x={n.x} y="22" textAnchor="middle" fill="var(--cat-amber)" fontSize="9.5" fontWeight="600">
                    ⏸ 自动让路等待
                  </text>
                )}
              </g>
            );
          })}

          {/* Traveling CAN packet */}
          <g transform={`translate(${64 + packetPos}, 82)`}>
            <rect x="-21" y="-4" width="42" height="16" rx="4" fill="var(--card)" stroke={frame.color} strokeWidth="2" />
            <text x="0" y="7" textAnchor="middle" fill={frame.color} fontSize="9.5" fontWeight="700" className="tabular">
              {activeId}
            </text>
          </g>

          {/* Bottom: Dual-track Differential Oscilloscope */}
          <rect x="14" y="118" width="432" height="126" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="26" y="135" fill="var(--foreground)" fontSize="11" fontWeight="600">
            {emiNoise ? '高压干扰同时打在蓝/橙两根线上 ↓' : '两条紧拧铜线上的电压 (CAN_H 与 CAN_L)'}
          </text>
          <text x="434" y="135" textAnchor="end" fill="var(--muted-foreground)" fontSize="9.5">
            蓝=CAN_H · 橙=CAN_L
          </text>

          <polyline points={pathH} fill="none" stroke="var(--cat-blue)" strokeWidth="1.9" />
          <polyline points={pathL} fill="none" stroke="var(--cat-orange)" strokeWidth="1.9" />

          {/* Clean horizontal separator between noisy wires and subtracted output */}
          <line x1="26" y1="200" x2="434" y2="200" stroke="var(--border)" strokeDasharray="3 3" />
          <text x="26" y="213" fill="var(--cat-green)" fontSize="9.5" fontWeight="700">
            {emiNoise
              ? '接收端相减 (蓝 − 橙)：干扰 +x 与 +x 抵消归零 → 0 误码！'
              : '接收端只看压差 (蓝 − 橙)：干净还原 0 / 1 信号'}
          </text>
          <polyline points={pathDiff} fill="none" stroke="var(--cat-green)" strokeWidth="2.5" />
        </svg>
      }
      controls={
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CAN_FRAMES) as FrameId[]).map((id) => {
              const active = id === activeId && !arbitrating;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveId(id);
                    setArbitrating(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-[12.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-primary-foreground border-transparent'
                      : 'bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  发送 {id} ({CAN_FRAMES[id].sender})
                </button>
              );
            })}
            <button
              type="button"
              onClick={triggerArbitration}
              className="px-3 py-1.5 rounded-lg border text-[12.5px] font-medium hover:bg-muted cursor-pointer"
              style={{ borderColor: 'var(--cat-purple)', color: 'var(--cat-purple)' }}
            >
              模拟“刹车”和“转向灯”同时抢线
            </button>
          </div>
          <LabSwitch
            label="注入发动机高压点火电磁干扰"
            description="观察蓝线和橙线一起剧烈抖动时，底部绿色「两线相减」结果为何完全不受影响"
            checked={emiNoise}
            onChange={setEmiNoise}
          />
        </div>
      }
      metrics={[
        { label: '当前抢到总线的 ID', value: activeId, sub: '数字越小越优先', dotColor: frame.color },
        { label: '发话电脑', value: frame.sender },
        { label: '两线抗干扰状态', value: emiNoise ? '强干扰已抵消' : '信号纯净', dotColor: 'var(--cat-green)' },
        { label: '还原出错位数', value: '0 / 10', unit: 'bit', sub: '两线相减完美免疫', dotColor: 'var(--cat-green)' },
      ]}
      summary={
        <span>
          {arbitrating ? (
            <>
              <strong className="text-foreground">紧急插队演示：</strong>
              ABS 刹车（ID: 0x080）和转向灯（ID: 0x3A0）在同一微秒同时开口，因为 0x080 数字更小，刹车指令毫不停顿直接赢得总线，转向灯自动安静等 0.2 毫秒再发！
            </>
          ) : (
            <>
              <strong className="text-foreground">{frame.sender}</strong> 正在一对铜线上广播{' '}
              <code className="tabular font-semibold">{activeId}</code>（{frame.desc}）。
              {emiNoise
                ? ' 两条线拧成麻花，噪音同时加在蓝线和橙线上，接收芯片做一次「蓝 − 橙」就把噪音减没了。'
                : ' 全车几十台电脑只需并联在这两根线上，彻底告别几百公斤蜘蛛网线束。'}
            </>
          )}
        </span>
      }
    />
  );
};
