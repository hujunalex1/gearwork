import React, { useState } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';

type LayoutType = 'FF' | 'FR' | 'MR' | 'AWD';

const LAYOUT_SPECS: Record<
  LayoutType,
  { label: string; staticFrontPct: number; desc: string; driveFront: boolean; driveRear: boolean }
> = {
  FF: {
    label: 'FF 前置前驱',
    staticFrontPct: 62,
    desc: '发动机和驱动轮全在车头，省空间又省钱；但猛踩油门重心后仰，前轮变轻就容易空转打滑。',
    driveFront: true,
    driveRear: false,
  },
  FR: {
    label: 'FR 前置后驱',
    staticFrontPct: 52,
    desc: '前轮专心管转向、后轮专心管推车，前后配重接近 50:50，开起来顺手均衡。',
    driveFront: false,
    driveRear: true,
  },
  MR: {
    label: 'MR 中置后驱',
    staticFrontPct: 42,
    desc: '沉重的发动机藏在座椅背后正中央，过弯转向极其灵活，加速时重心压在后驱动轮上抓地极狠。',
    driveFront: false,
    driveRear: true,
  },
  AWD: {
    label: 'AWD 四轮驱动',
    staticFrontPct: 55,
    desc: '四条轮胎一起使劲，不管加速后仰还是雨雪过弯，几乎不浪费任何一条轮胎的抓地力。',
    driveFront: true,
    driveRear: true,
  },
};

export const DrivetrainLayoutLab: React.FC = () => {
  const [layout, setLayout] = useState<LayoutType>('FF');
  const [longG, setLongG] = useState(-0.6);
  const [latG, setLatG] = useState(0);

  const spec = LAYOUT_SPECS[layout];
  const frontDeltaPct = -longG * 16;
  const frontPct = Math.max(20, Math.min(82, Math.round(spec.staticFrontPct + frontDeltaPct)));
  const rearPct = 100 - frontPct;

  const rightShiftPct = -latG * 14;
  const leftFrac = 0.5 - rightShiftPct / 100;
  const rightFrac = 1 - leftFrac;

  const flLoad = Math.round(frontPct * leftFrac);
  const frLoad = Math.round(frontPct * rightFrac);
  const rlLoad = Math.round(rearPct * leftFrac);
  const rrLoad = Math.round(rearPct * rightFrac);

  const radiusFromLoad = (pct: number) => 9 + (pct / 55) * 11;

  const cgX =
    layout === 'FF' ? 148 : layout === 'FR' ? 168 : layout === 'MR' ? 196 : 162;
  const cgShiftX = -longG * 22;
  const cgShiftY = -latG * 14;

  const handleReset = () => {
    setLayout('FF');
    setLongG(-0.6);
    setLatG(0);
  };

  return (
    <LabShell
      title="驱动布局与「重心压哪边」实验台"
      instruction="圆圈越大说明这条轮胎被压得越紧、抓地力越强。拖动「急刹/加速」看整车重量怎么像车厢里的乘客一样前扑后仰。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 250" className="w-full h-auto block">
          {/* Left: Top-down drivetrain & 4-wheel vertical load circles */}
          <rect x="14" y="12" width="276" height="226" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="26" y="30" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            俯视四轮承重 ({spec.label})
          </text>
          {/* Clear legend */}
          <circle cx="28" cy="43" r="3" fill="var(--cat-blue)" />
          <text x="34" y="46" fill="var(--muted-foreground)" fontSize="9">驱动轮</text>
          <circle cx="76" cy="43" r="3" fill="var(--cat-amber)" />
          <text x="82" y="46" fill="var(--muted-foreground)" fontSize="9">从动轮</text>
          <circle cx="124" cy="43" r="3" fill="var(--cat-purple)" />
          <text x="130" y="46" fill="var(--muted-foreground)" fontSize="9">动态重心</text>

          {/* Chassis body (facing left) */}
          <rect x="66" y="80" width="174" height="96" rx="22" fill="var(--sunken)" stroke="var(--foreground)" strokeWidth="2" />
          <text x="43" y="132" fill="var(--muted-foreground)" fontSize="10.5" fontWeight="600">车头</text>

          {/* Labeled Engine block */}
          {layout === 'FF' && (
            <g>
              <rect x="78" y="109" width="38" height="36" rx="5" fill="var(--cat-orange)" fillOpacity="0.28" stroke="var(--cat-orange)" strokeWidth="2" />
              <text x="97" y="130" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="700">发动机</text>
            </g>
          )}
          {(layout === 'FR' || layout === 'AWD') && (
            <g>
              <rect x="78" y="112" width="40" height="30" rx="5" fill="var(--cat-orange)" fillOpacity="0.28" stroke="var(--cat-orange)" strokeWidth="2" />
              <text x="98" y="130" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="700">发动机</text>
              <line x1="118" y1="127" x2="210" y2="127" stroke="var(--cat-blue)" strokeWidth="4" />
            </g>
          )}
          {layout === 'MR' && (
            <g>
              <rect x="158" y="111" width="44" height="32" rx="5" fill="var(--cat-orange)" fillOpacity="0.28" stroke="var(--cat-orange)" strokeWidth="2" />
              <text x="180" y="130" textAnchor="middle" fill="var(--foreground)" fontSize="9" fontWeight="700">发动机</text>
            </g>
          )}

          {/* Axles */}
          <line x1="98" y1="86" x2="98" y2="170" stroke={spec.driveFront ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth="3.5" />
          <line x1="210" y1="86" x2="210" y2="170" stroke={spec.driveRear ? 'var(--cat-blue)' : 'var(--border)'} strokeWidth="3.5" />

          {/* 4 Load Circles */}
          {[
            { x: 98, y: 86, load: flLoad, driven: spec.driveFront, label: `左前 ${flLoad}%` },
            { x: 98, y: 170, load: frLoad, driven: spec.driveFront, label: `右前 ${frLoad}%` },
            { x: 210, y: 86, load: rlLoad, driven: spec.driveRear, label: `左后 ${rlLoad}%` },
            { x: 210, y: 170, load: rrLoad, driven: spec.driveRear, label: `右后 ${rrLoad}%` },
          ].map((w, idx) => (
            <g key={idx}>
              <circle
                cx={w.x}
                cy={w.y}
                r={radiusFromLoad(w.load)}
                fill={w.driven ? 'var(--cat-blue)' : 'var(--cat-amber)'}
                fillOpacity="0.22"
                stroke={w.driven ? 'var(--cat-blue)' : 'var(--cat-amber)'}
                strokeWidth="2"
              />
              <rect x={w.x - 11} y={w.y - 6} width="22" height="12" rx="3" fill="var(--foreground)" />
              <text
                x={w.x}
                y={idx % 2 === 0 ? 60 : 210}
                textAnchor="middle"
                fill="var(--foreground)"
                fontSize="10"
                className="tabular"
              >
                {w.label}
              </text>
            </g>
          ))}

          {/* Dynamic weight-transfer arrow from static CG to shifted CG */}
          {(Math.abs(longG) > 0.1 || Math.abs(latG) > 0.1) && (
            <line
              x1={cgX}
              y1={127}
              x2={cgX + cgShiftX}
              y2={127 + cgShiftY}
              stroke="var(--cat-purple)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          )}
          <circle cx={cgX + cgShiftX} cy={127 + cgShiftY} r="6.5" fill="var(--cat-purple)" stroke="var(--card)" strokeWidth="2" />

          {/* Bottom shift hint */}
          <text x="152" y="228" textAnchor="middle" fill="var(--cat-purple)" fontSize="10" fontWeight="600">
            {longG < -0.2
              ? '◀ 急刹惯性：重量全砸向前轮，前圈变大！'
              : longG > 0.2
                ? '加速惯性：重量往后压实后轮 ▶'
                : Math.abs(latG) > 0.2
                  ? `${latG > 0 ? '右转离心力：重量压向左侧外轮' : '左转离心力：重量压向右侧外轮'}`
                  : '匀速直行：按静态布局均匀承重'}
          </text>

          {/* Right: Front vs Rear Weight Balance & Side Pitch */}
          <rect x="300" y="12" width="146" height="226" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="312" y="31" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            实时前后承重比
          </text>

          <text x="312" y="68" fill="var(--cat-blue)" fontSize="11" fontWeight="600" className="tabular">
            前轮扛重 {frontPct}%
          </text>
          <rect x="312" y="76" width="120" height="16" rx="4" fill="var(--muted)" />
          <rect x="312" y="76" width={(frontPct / 100) * 120} height="16" rx="4" fill="var(--cat-blue)" />

          <text x="312" y="120" fill="var(--cat-orange)" fontSize="11" fontWeight="600" className="tabular">
            后轮扛重 {rearPct}%
          </text>
          <rect x="312" y="128" width="120" height="16" rx="4" fill="var(--muted)" />
          <rect x="312" y="128" width={(rearPct / 100) * 120} height="16" rx="4" fill="var(--cat-orange)" />

          <g transform={`translate(372, 186) rotate(${longG * 7})`}>
            <rect x="-44" y="-12" width="88" height="20" rx="5" fill="var(--muted)" stroke="var(--foreground)" strokeWidth="1.6" />
            <circle cx="-26" cy="10" r="7" fill="var(--foreground)" />
            <circle cx="26" cy="10" r="7" fill="var(--foreground)" />
          </g>
          <text x="372" y="218" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
            {longG < -0.2 ? '刹车「点头」压前轮' : longG > 0.2 ? '加速「抬头」压后轮' : '车身水平'}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="选择驱动形式"
            value={layout}
            onChange={setLayout}
            options={[
              { value: 'FF', label: 'FF 前置前驱' },
              { value: 'FR', label: 'FR 前置后驱' },
              { value: 'MR', label: 'MR 中置后驱' },
              { value: 'AWD', label: 'AWD 四驱' },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <LabSlider
              label="刹车 / 加速力度（左急刹 / 右加速）"
              value={longG}
              min={-1.0}
              max={0.8}
              step={0.1}
              formatValue={(v) => (v < 0 ? `急刹 ${v.toFixed(1)}G` : v > 0 ? `加速 +${v.toFixed(1)}G` : '匀速 0.0G')}
              dotColor="var(--cat-orange)"
              onChange={setLongG}
            />
            <LabSlider
              label="过弯甩力（左转 / 右转）"
              value={latG}
              min={-1.0}
              max={1.0}
              step={0.1}
              formatValue={(v) => (v === 0 ? '直行 0.0G' : `${v > 0 ? '右转' : '左转'} ${Math.abs(v).toFixed(1)}G`)}
              dotColor="var(--cat-purple)"
              onChange={setLatG}
            />
          </div>
        </div>
      }
      metrics={[
        { label: '前轮总承重', value: `${frontPct}%`, sub: `静止基准 ${spec.staticFrontPct}%`, dotColor: 'var(--cat-blue)' },
        { label: '后轮总承重', value: `${rearPct}%`, dotColor: 'var(--cat-orange)' },
        { label: '驱动轮吃到的车重', value: `${layout === 'AWD' ? 100 : layout === 'FF' ? frontPct : rearPct}%`, sub: '越高越不易起步打滑', dotColor: 'var(--cat-green)' },
      ]}
      summary={
        <span>
          <strong className="text-foreground">{spec.label}：</strong>
          {spec.desc}
          {longG < -0.3
            ? ` 急刹车时前轮瞬间扛起了 ${frontPct}% 车重，这就是为什么所有车的前刹车盘都比后轮大得多！`
            : longG > 0.3 && layout === 'FF'
              ? ` 注意：猛加速重心往后仰，前驱动轮只剩 ${frontPct}% 承重，大马力前驱车起步极易“挠胎打滑”。`
              : ''}
        </span>
      }
    />
  );
};
