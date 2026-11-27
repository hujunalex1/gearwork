import React, { useState, useRef } from 'react';
import { LabShell } from '../components/LabShell';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';
import { useRafLoop } from '../hooks/useRafLoop';
import { buildGearPath } from '../utils/geometry';

type GearKey = '1' | '2' | '3' | '4' | '5' | 'R';

interface GearSpec {
  label: string;
  role: string;
  zDrive: number;
  zDriven: number;
  ratio: number;
  reverse?: boolean;
}

const GEARS: Record<GearKey, GearSpec> = {
  '1': { label: '1挡', role: '起步/爬陡坡 · 力气最大', zDrive: 12, zDriven: 30, ratio: 3.62 },
  '2': { label: '2挡', role: '低速加速', zDrive: 16, zDriven: 26, ratio: 2.18 },
  '3': { label: '3挡', role: '市区巡航', zDrive: 20, zDriven: 22, ratio: 1.48 },
  '4': { label: '4挡', role: '接近 1:1 直连', zDrive: 23, zDriven: 19, ratio: 1.08 },
  '5': { label: '5挡', role: '高速巡航 · 省油安静', zDrive: 26, zDriven: 17, ratio: 0.84 },
  R: { label: 'R倒挡', role: '插入惰轮 · 反转倒车', zDrive: 13, zDriven: 29, ratio: -3.45, reverse: true },
};

export const GearboxRatiosLab: React.FC = () => {
  const [gear, setGear] = useState<GearKey>('1');
  const [rpm, setRpm] = useState(2500);
  const [engineTorque, setEngineTorque] = useState(180);
  const [inAngle, setInAngle] = useState(0);
  const angleRef = useRef(0);

  const spec = GEARS[gear];
  const absRatio = Math.abs(spec.ratio);
  const outRpm = Math.round(rpm / absRatio);
  const finalDrive = 3.9;
  const wheelTorque = Math.round(engineTorque * absRatio * finalDrive * 0.92);
  const wheelRpm = rpm / (absRatio * finalDrive);
  const speedKmh = Math.round((wheelRpm * 2 * Math.PI * 0.315 * 60) / 1000);

  useRafLoop((dt) => {
    const visualInSpeed = (rpm / 1000) * 140;
    angleRef.current = (angleRef.current + dt * visualInSpeed) % 36000;
    setInAngle(angleRef.current);
  });

  const mod = 2.55;
  const zIn = spec.zDrive;
  const zOut = spec.zDriven;
  const dCenter = (mod * (zIn + zOut)) / 2;
  const gearInPath = React.useMemo(() => buildGearPath(zIn, mod, 5), [zIn]);
  const gearOutPath = React.useMemo(() => buildGearPath(zOut, mod, 6), [zOut]);
  const idlerPath = React.useMemo(() => buildGearPath(11, mod, 4), []);

  const leftCenterX = 82;
  const leftCenterY = 122;
  const secondCenterX = spec.reverse
    ? leftCenterX + (mod * (zIn + 22 + zOut)) / 2
    : leftCenterX + dCenter;
  const phaseOffset = 180 / zOut;

  const drivenRot = spec.reverse ? (inAngle * zIn) / zOut : -(inAngle * zIn) / zOut + phaseOffset;

  const maxSpeedRef = 210;
  const maxTorqueRef = 3200;

  const handleReset = () => {
    setGear('1');
    setRpm(2500);
    setEngineTorque(180);
  };

  return (
    <LabShell
      title="变速箱齿轮啮合：用转速换力气实验台"
      instruction="从 1 挡一路切到 5 挡，盯住齿轮上的橙/蓝指针数圈数：小齿轮转 3 圈大齿轮才转 1 圈，慢了 3 倍却赚到 3 倍推力；再切 R 倒挡看转向如何瞬间翻转。"
      onReset={handleReset}
      stage={
        <svg viewBox="0 0 460 228" className="w-full h-auto block">
          {/* Left box: Meshed gears with unmistakable spoke pointer & rotation arrow */}
          <rect x="14" y="14" width="242" height="200" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="26" y="33" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            {spec.label} · {spec.role}
          </text>
          <text x="26" y="48" fill="var(--muted-foreground)" fontSize="10" className="tabular">
            发动机转 {absRatio.toFixed(2)} 圈 → 输出轴转 1 圈 ({spec.reverse ? '反转' : '正转'})
          </text>

          {/* Drive gear (engine side) */}
          <g transform={`translate(${leftCenterX}, ${leftCenterY}) rotate(${inAngle})`}>
            <path d={gearInPath} fill="var(--cat-orange)" fillOpacity="0.2" stroke="var(--cat-orange)" strokeWidth="1.6" />
            <line x1="0" y1="0" x2={(mod * zIn) / 2 - 4} y2="0" stroke="var(--cat-orange)" strokeWidth="3" strokeLinecap="round" />
            <circle r="3.5" fill="var(--cat-orange)" />
          </g>
          <text x={leftCenterX} y="182" textAnchor="middle" fill="var(--cat-orange)" fontSize="10" fontWeight="600">
            主动轮 ↻
          </text>

          {/* Reverse idler */}
          {spec.reverse && (
            <g>
              <g transform={`translate(${leftCenterX + (mod * (zIn + 11)) / 2}, ${leftCenterY}) rotate(${-(inAngle * zIn) / 11 + 16})`}>
                <path d={idlerPath} fill="var(--cat-purple)" fillOpacity="0.25" stroke="var(--cat-purple)" strokeWidth="1.5" />
                <line x1="0" y1="0" x2="10" y2="0" stroke="var(--cat-purple)" strokeWidth="2.2" />
              </g>
              <text x={leftCenterX + (mod * (zIn + 11)) / 2} y="82" textAnchor="middle" fill="var(--cat-purple)" fontSize="9.5" fontWeight="600">
                倒挡惰轮 ↺
              </text>
            </g>
          )}

          {/* Driven gear (wheel side) */}
          <g transform={`translate(${secondCenterX}, ${leftCenterY}) rotate(${drivenRot})`}>
            <path d={gearOutPath} fill="var(--cat-blue)" fillOpacity="0.2" stroke="var(--cat-blue)" strokeWidth="1.6" />
            <line x1="0" y1="0" x2={(mod * zOut) / 2 - 4} y2="0" stroke="var(--cat-blue)" strokeWidth="3" strokeLinecap="round" />
            <circle r="4" fill="var(--cat-blue)" />
          </g>
          <text x={secondCenterX} y="182" textAnchor="middle" fill="var(--cat-blue)" fontSize="10" fontWeight="600">
            输出轮 {spec.reverse ? '↻ 反转倒车!' : '↺ 前进'}
          </text>

          <text x="135" y="202" textAnchor="middle" fill={spec.reverse ? 'var(--cat-purple)' : 'var(--muted-foreground)'} fontSize="10">
            {spec.reverse ? '多咬合 1 颗紫色惰轮 → 输出方向立刻反转' : `数一数两根指针：每转一圈的转速比就是 ${spec.ratio.toFixed(2)}:1`}
          </text>

          {/* Right box: Speed vs Force See-saw */}
          <rect x="264" y="14" width="182" height="200" rx="8" fill="var(--card)" stroke="var(--border)" />
          <text x="276" y="33" fill="var(--foreground)" fontSize="11.5" fontWeight="600">
            力气与车速的跷跷板
          </text>
          <text x="276" y="48" fill="var(--muted-foreground)" fontSize="10">
            能量守恒：力大就慢，跑快就力小
          </text>

          {/* Force/Torque bar */}
          <text x="276" y="76" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            轮子上的推力 (放大 {absRatio.toFixed(1)}×)
          </text>
          <rect x="276" y="84" width="156" height="16" rx="4" fill="var(--muted)" />
          <rect x="276" y="84" width={Math.min(156, (wheelTorque / maxTorqueRef) * 156)} height="16" rx="4" fill="var(--cat-orange)" />
          <text x="276" y="114" fill="var(--cat-orange)" fontSize="12" fontWeight="700" className="tabular">
            {wheelTorque} N·m
          </text>

          {/* Speed bar */}
          <text x="276" y="144" fill="var(--foreground)" fontSize="10.5" fontWeight="600">
            汽车行驶车速
          </text>
          <rect x="276" y="152" width="156" height="16" rx="4" fill="var(--muted)" />
          <rect x="276" y="152" width={Math.min(156, (speedKmh / maxSpeedRef) * 156)} height="16" rx="4" fill="var(--cat-blue)" />
          <text x="276" y="182" fill="var(--cat-blue)" fontSize="12" fontWeight="700" className="tabular">
            {spec.reverse ? `向后倒车 ${speedKmh}` : `${speedKmh}`} km/h
          </text>

          <text x="276" y="202" fill="var(--muted-foreground)" fontSize="10">
            {spec.reverse
              ? '适合：低速倒车入库（大推力反转）'
              : absRatio > 2
                ? '适合：起步 / 满载爬坡'
                : absRatio < 1
                  ? '适合：高速巡航省油'
                  : '适合：城市平顺加速'}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabSegmentedControl
            label="切换挡位"
            value={gear}
            onChange={setGear}
            options={[
              { value: '1', label: '1挡 (力最大)' },
              { value: '2', label: '2挡' },
              { value: '3', label: '3挡' },
              { value: '4', label: '4挡' },
              { value: '5', label: '5挡 (最快)' },
              { value: 'R', label: 'R倒挡' },
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <LabSlider
              label="发动机转速"
              value={rpm}
              min={800}
              max={6000}
              step={100}
              unit="RPM"
              dotColor="var(--cat-orange)"
              onChange={setRpm}
            />
            <LabSlider
              label="发动机自身扭力"
              value={engineTorque}
              min={80}
              max={400}
              step={10}
              unit="N·m"
              dotColor="var(--cat-blue)"
              onChange={setEngineTorque}
            />
          </div>
        </div>
      }
      metrics={[
        { label: '挡位缩放倍数', value: `${spec.ratio.toFixed(2)} : 1`, dotColor: 'var(--cat-purple)' },
        { label: '输出轴转速', value: `${spec.reverse ? '-' : ''}${outRpm}`, unit: 'RPM' },
        { label: '轮端最终推力', value: `${wheelTorque}`, unit: 'N·m', dotColor: 'var(--cat-orange)' },
        { label: '对应行驶车速', value: `${speedKmh}`, unit: 'km/h', dotColor: 'var(--cat-blue)' },
      ]}
      summary={
        <span>
          {spec.reverse
            ? '倒挡并没有让发动机反转，只是在主动轮和输出轮之间插进了一颗紫色「惰轮」，把旋转方向反过来实现倒车。'
            : absRatio > 2
              ? `${spec.label}就像骑变速自行车挂在「前小后大」盘：脚蹬得飞快车却走得慢，但把推力放大了 ${absRatio.toFixed(1)} 倍，轻松拉动两吨车身起步爬坡。`
              : `${spec.label}反过来「前大后小」，输出轴甚至转得比发动机还快，让你用 ${rpm} RPM 的安静低转速就能稳跑 ${speedKmh} km/h。`}
        </span>
      }
    />
  );
};
