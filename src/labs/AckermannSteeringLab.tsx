import React, { useState } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSwitch } from '../components/LabControls';

export const AckermannSteeringLab: React.FC = () => {
  const [wheelDeg, setWheelDeg] = useState(330);
  const [useAckermann, setUseAckermann] = useState(true);

  const avgSteerDeg = wheelDeg / 13.5;
  const isStraight = Math.abs(avgSteerDeg) < 0.8;

  const L = 92;
  const W = 52;
  const frontY = 74;
  const rearY = 166;
  const leftX = 204;
  const rightX = 256;

  const dir = avgSteerDeg >= 0 ? 1 : -1;
  const absAvgRad = (Math.abs(avgSteerDeg) * Math.PI) / 180;

  let leftAngleDeg = 0;
  let rightAngleDeg = 0;

  if (!isStraight) {
    const R = L / Math.tan(absAvgRad);
    const innerRad = Math.atan(L / Math.max(20, R - W / 2));
    const outerRad = Math.atan(L / (R + W / 2));
    const innerDeg = (innerRad * 180) / Math.PI;
    const outerDeg = (outerRad * 180) / Math.PI;

    if (useAckermann) {
      if (dir > 0) {
        rightAngleDeg = innerDeg;
        leftAngleDeg = outerDeg;
      } else {
        leftAngleDeg = -innerDeg;
        rightAngleDeg = -outerDeg;
      }
    } else {
      leftAngleDeg = avgSteerDeg;
      rightAngleDeg = avgSteerDeg;
    }
  }

  const rackShift = (wheelDeg / 540) * 12;

  const getRearIntersectX = (wx: number, angDeg: number) => {
    if (Math.abs(angDeg) < 0.5) return null;
    const rad = (angDeg * Math.PI) / 180;
    return wx + L / Math.tan(rad);
  };

  const ixL = getRearIntersectX(leftX, leftAngleDeg);
  const ixR = getRearIntersectX(rightX, rightAngleDeg);
  const icrInStage =
    ixL !== null &&
    ixR !== null &&
    Math.min(ixL, ixR) >= 16 &&
    Math.max(ixL, ixR) <= 444;

  // Radii from each front wheel to its instantaneous center for drawing visible concentric/conflicting turning arcs
  const rLeft = ixL !== null ? Math.hypot(leftX - ixL, frontY - rearY) : 0;
  const rRight = ixR !== null ? Math.hypot(rightX - ixR, frontY - rearY) : 0;

  const realTurnRadiusM = isStraight ? Infinity : (2.7 / Math.tan(absAvgRad)).toFixed(1);
  const angleDiff = Math.abs(Math.abs(leftAngleDeg) - Math.abs(rightAngleDeg));

  const handleReset = () => {
    setWheelDeg(330);
    setUseAckermann(true);
  };

  return (
    <LabShell
      title="齿轮齿条与阿克曼转向「同心圆」实验台"
      instruction="向右打方向看两条圆弧轨道：内侧轮画小圈、外侧轮画大圈。关掉「阿克曼转向」再看两个圆心裂开后轮胎为何会搓地。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 228" className="w-full h-auto block">
          <defs>
            <clipPath id="ackermann-ray-clip">
              <rect x="12" y="10" width="436" height="190" />
            </clipPath>
          </defs>

          {/* Rear axle reference line */}
          <line x1="16" y1={rearY} x2="444" y2={rearY} stroke="var(--border)" strokeWidth="1.3" strokeDasharray="4 4" />

          {/* Concentric (or conflicting) wheel turning arcs! */}
          {!isStraight && ixL !== null && ixR !== null && (
            <g clipPath="url(#ackermann-ray-clip)">
              <circle
                cx={ixL}
                cy={rearY}
                r={rLeft}
                fill="none"
                stroke="var(--cat-blue)"
                strokeWidth="1.4"
                opacity="0.32"
              />
              <circle
                cx={ixR}
                cy={rearY}
                r={rRight}
                fill="none"
                stroke={useAckermann ? 'var(--cat-orange)' : 'var(--cat-red)'}
                strokeWidth="1.4"
                opacity="0.32"
              />
            </g>
          )}

          {/* Chassis outline */}
          <rect x="192" y="50" width="76" height="134" rx="14" fill="var(--card)" stroke="var(--border)" strokeWidth="1.8" />

          {/* Steering Rack & Pinion */}
          <rect x={208 + rackShift} y="80" width="44" height="6" rx="2" fill="var(--cat-teal)" />
          <g transform={`translate(230, 71) rotate(${wheelDeg * 0.4})`}>
            <circle r="6" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.8" />
            <line x1="-4.5" y1="0" x2="4.5" y2="0" stroke="var(--foreground)" strokeWidth="1.8" />
          </g>
          <line x1={208 + rackShift} y1="83" x2={leftX} y2={frontY} stroke="var(--cat-teal)" strokeWidth="2.2" />
          <line x1={252 + rackShift} y1="83" x2={rightX} y2={frontY} stroke="var(--cat-teal)" strokeWidth="2.2" />

          {/* Rear Axle & Rear Wheels */}
          <line x1={leftX} y1={rearY} x2={rightX} y2={rearY} stroke="var(--foreground)" strokeWidth="2.8" />
          <rect x={leftX - 6} y={rearY - 13} width="12" height="26" rx="3" fill="var(--foreground)" />
          <rect x={rightX - 6} y={rearY - 13} width="12" height="26" rx="3" fill="var(--foreground)" />

          {/* True un-warped wheel normal rays */}
          {!isStraight && ixL !== null && ixR !== null && (
            <g clipPath="url(#ackermann-ray-clip)">
              <line x1={leftX} y1={frontY} x2={ixL} y2={rearY} stroke="var(--cat-blue)" strokeWidth="1.6" strokeDasharray="5 4" />
              <line
                x1={rightX}
                y1={frontY}
                x2={ixR}
                y2={rearY}
                stroke={useAckermann ? 'var(--cat-orange)' : 'var(--cat-red)'}
                strokeWidth="1.6"
                strokeDasharray="5 4"
              />
              {icrInStage && (
                <>
                  <circle cx={ixL} cy={rearY} r="5" fill={useAckermann ? 'var(--cat-green)' : 'var(--cat-red)'} />
                  {!useAckermann && Math.abs(ixR - ixL) > 4 && (
                    <circle cx={ixR} cy={rearY} r="5" fill="var(--cat-red)" />
                  )}
                </>
              )}
            </g>
          )}

          {/* Front wheel labels showing inner vs outer angle clearly */}
          {!isStraight && (
            <>
              <text x="172" y="42" textAnchor="end" fill="var(--cat-blue)" fontSize="10" fontWeight="600" className="tabular">
                {dir > 0 ? `外轮(大圈) ${Math.abs(leftAngleDeg).toFixed(1)}°` : `内轮(小圈) ${Math.abs(leftAngleDeg).toFixed(1)}°`}
              </text>
              <text x="288" y="42" textAnchor="start" fill="var(--cat-orange)" fontSize="10" fontWeight="600" className="tabular">
                {dir > 0 ? `内轮(小圈) ${Math.abs(rightAngleDeg).toFixed(1)}°` : `外轮(大圈) ${Math.abs(rightAngleDeg).toFixed(1)}°`}
              </text>
            </>
          )}

          {/* Front Wheels */}
          <g transform={`translate(${leftX}, ${frontY}) rotate(${leftAngleDeg})`}>
            <rect x="-6" y="-13" width="12" height="26" rx="3" fill="var(--cat-blue)" />
          </g>
          <g transform={`translate(${rightX}, ${frontY}) rotate(${rightAngleDeg})`}>
            <rect x="-6" y="-13" width="12" height="26" rx="3" fill="var(--cat-orange)" />
          </g>

          {/* Mini Steering Wheel */}
          <g transform="translate(56, 48)">
            <circle r="24" fill="var(--card)" stroke="var(--border)" />
            <g transform={`rotate(${wheelDeg})`}>
              <circle r="18" fill="none" stroke="var(--foreground)" strokeWidth="3.2" />
              <line x1="-16" y1="0" x2="16" y2="0" stroke="var(--foreground)" strokeWidth="2.6" />
              <line x1="0" y1="0" x2="0" y2="16" stroke="var(--foreground)" strokeWidth="2.6" />
              <circle cx="0" cy="-18" r="2.8" fill="var(--cat-orange)" />
            </g>
            <text x="0" y="38" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10" className="tabular">
              方向盘 {wheelDeg > 0 ? `+${wheelDeg}°` : `${wheelDeg}°`}
            </text>
          </g>

          {/* Centered status text below rear axle (never clips) */}
          {!isStraight && (
            <text
              x="230"
              y="214"
              textAnchor="middle"
              fill={!icrInStage ? 'var(--muted-foreground)' : useAckermann ? 'var(--cat-green)' : 'var(--cat-red)'}
              fontSize="11"
              fontWeight="600"
            >
              {!icrInStage
                ? '当前转角较小，转弯圆心在画幅外侧（继续打大方向盘可移入视野）'
                : useAckermann
                  ? '两道圆弧共用同一个绿色圆心：四个轮子顺滑滚动不搓胎'
                  : '两个红点圆心错开：两前轮想往不同圆弧走，互相较劲硬搓轮胎！'}
            </text>
          )}
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSlider
            label="打方向盘（左打 / 右打，约 1.5 圈打死）"
            value={wheelDeg}
            min={-540}
            max={540}
            step={15}
            formatValue={(v) => (v === 0 ? '回正 0°' : v < 0 ? `左打 ${Math.abs(v)}°` : `右打 ${v}°`)}
            dotColor="var(--cat-teal)"
            onChange={setWheelDeg}
          />
          <LabSwitch
            label="启用阿克曼几何（内轮比外轮转得更狠）"
            description="关闭后强行让两只前轮转过相同角度，看看两道圆弧轨道如何打架"
            checked={useAckermann}
            onChange={setUseAckermann}
          />
        </div>
      }
      metrics={[
        {
          label: '左前轮转角',
          value: `${Math.abs(leftAngleDeg).toFixed(1)}°`,
          sub: dir > 0 ? '外侧走大圈' : dir < 0 ? '内侧走小圈' : '回正',
          dotColor: 'var(--cat-blue)',
        },
        {
          label: '右前轮转角',
          value: `${Math.abs(rightAngleDeg).toFixed(1)}°`,
          sub: dir > 0 ? '内侧走小圈' : dir < 0 ? '外侧走大圈' : '回正',
          dotColor: 'var(--cat-orange)',
        },
        {
          label: '内轮多转了',
          value: `${angleDiff.toFixed(1)}°`,
          dotColor: useAckermann ? 'var(--cat-green)' : 'var(--cat-red)',
        },
        {
          label: '估算转弯半径',
          value: realTurnRadiusM === Infinity ? '∞' : `${realTurnRadiusM}`,
          unit: realTurnRadiusM === Infinity ? '' : 'm',
          sub: '家用车 2.7m 轴距',
        },
      ]}
      summary={
        <span>
          {isStraight
            ? '方向盘回正，齿条居中，两前轮平行直行。'
            : useAckermann
              ? `画同心圆时内圈比外圈更急，所以内侧前轮自动多拐了 ${angleDiff.toFixed(1)}°，让两道圆弧严丝合缝绕着同一个圆心旋转。`
              : '如果两前轮傻傻地转过同样角度，它们各自想绕两个不同的圆心拐弯，结果只能在地面硬生生横着搓胎！'}
        </span>
      }
    />
  );
};
