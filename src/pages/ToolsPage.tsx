import React, { useState } from 'react';
import { Wrench } from 'lucide-react';
import { LabSlider, LabSegmentedControl } from '../components/LabControls';

export const ToolsPage: React.FC = () => {
  // 1. Gear ratio & speed calculator
  const [rpm, setRpm] = useState(3000);
  const [finalDrive, setFinalDrive] = useState(3.9);
  const [tireWidth, setTireWidth] = useState(225);
  const [aspectRatio, setAspectRatio] = useState(45);
  const [rimInch, setRimInch] = useState(18);

  const tireDiameterM = (rimInch * 25.4 + 2 * tireWidth * (aspectRatio / 100)) / 1000;
  const tireCircumferenceM = Math.PI * tireDiameterM;
  const gearList = [
    { name: '1挡', ratio: 3.62 },
    { name: '2挡', ratio: 2.18 },
    { name: '3挡', ratio: 1.48 },
    { name: '4挡', ratio: 1.08 },
    { name: '5挡', ratio: 0.84 },
    { name: '6挡', ratio: 0.68 },
  ];

  // 2. Power / Torque converter
  const [torqueNm, setTorqueNm] = useState(280);
  const [convRpm, setConvRpm] = useState(4200);
  const powerKw = (torqueNm * convRpm) / 9549;
  const powerPs = powerKw * 1.3596;
  const powerHp = powerKw * 1.341;

  // 3. Stopping distance visualizer
  const [brakeSpeedKmh, setBrakeSpeedKmh] = useState(100);
  const [reactionSec, setReactionSec] = useState(0.8);
  const [roadMuKey, setRoadMuKey] = useState<'dry' | 'wet' | 'ice'>('dry');
  const muMap = { dry: 0.85, wet: 0.5, ice: 0.2 };
  const mu = muMap[roadMuKey];
  const vMs = brakeSpeedKmh / 3.6;
  const reactionDist = Number((vMs * reactionSec).toFixed(1));
  const brakeDist = Number(((vMs * vMs) / (2 * mu * 9.81)).toFixed(1));
  const totalDist = Number((reactionDist + brakeDist).toFixed(1));
  const barScaleMax = Math.max(120, totalDist);
  const reactionWidthPct = Math.min(100, (reactionDist / barScaleMax) * 100);
  const brakeWidthPct = Math.min(100 - reactionWidthPct, (brakeDist / barScaleMax) * 100);

  // 4. Fuel vs EV energy cost
  const [fuelL100, setFuelL100] = useState(7.5);
  const [fuelPrice, setFuelPrice] = useState(8.0);
  const [evKwh100, setEvKwh100] = useState(15.0);
  const [evPrice, setEvPrice] = useState(1.1);
  const fuelPerKm = (fuelL100 * fuelPrice) / 100;
  const evPerKm = (evKwh100 * evPrice) / 100;

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-8">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
          <Wrench className="w-4 h-4" />
          <span>工程实用计算器</span>
        </div>
        <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-foreground">
          汽车工程工具箱
        </h1>
        <p className="text-[14.5px] text-muted-foreground">
          把常见汽车参数拨一拨，实时看懂轮胎外径、齿轮车速、马力扭矩与制动距离之间的定量关系。
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {/* Tool 1: Gear Ratio & Speed */}
        <section className="rounded-xl border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b font-semibold text-[15px] text-foreground">
            1. 挡位传动比、轮胎规格与理论车速计算器
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <LabSlider label="发动机转速" value={rpm} min={1000} max={6500} step={100} unit="RPM" onChange={setRpm} />
              <LabSlider label="主减速比" value={finalDrive} min={2.8} max={4.8} step={0.1} formatValue={(v) => `${v.toFixed(1)}:1`} onChange={setFinalDrive} />
              <LabSlider label="胎宽 / 扁平比" value={tireWidth} min={185} max={275} step={10} formatValue={(v) => `${v}/${aspectRatio}`} onChange={setTireWidth} />
              <LabSlider label="轮毂直径" value={rimInch} min={15} max={21} step={1} unit="英寸" onChange={setRimInch} />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-muted-foreground">
              <span>当前轮胎规格：<strong className="tabular text-foreground">{tireWidth}/{aspectRatio} R{rimInch}</strong></span>
              <span>轮胎外径：<strong className="tabular text-foreground">{(tireDiameterM * 1000).toFixed(0)} mm</strong></span>
              <button
                type="button"
                onClick={() => setAspectRatio((r) => (r === 45 ? 55 : r === 55 ? 35 : 45))}
                className="px-2 py-0.5 rounded border text-[12px] hover:bg-muted cursor-pointer"
              >
                切换扁平比 ({aspectRatio})
              </button>
            </div>
            <div className="space-y-2 pt-2 border-t">
              {gearList.map((g) => {
                const wheelRpm = rpm / (g.ratio * finalDrive);
                const kmh = (wheelRpm * tireCircumferenceM * 60) / 1000;
                return (
                  <div key={g.name} className="flex items-center gap-3 text-[13px]">
                    <span className="w-10 font-medium text-foreground">{g.name}</span>
                    <span className="tabular w-14 text-faint-foreground">{g.ratio}:1</span>
                    <div className="flex-1 h-4 rounded bg-sunken overflow-hidden border">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${Math.min(100, (kmh / 260) * 100)}%`,
                          backgroundColor: 'var(--cat-blue)',
                        }}
                      />
                    </div>
                    <span className="tabular w-20 text-right font-semibold text-foreground">
                      {kmh.toFixed(0)} km/h
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tool 2: Power & Torque */}
        <section className="rounded-xl border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b font-semibold text-[15px] text-foreground">
            2. 功率、扭矩与马力实时换算器
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabSlider label="当前输出扭矩 T" value={torqueNm} min={80} max={700} step={10} unit="N·m" dotColor="var(--cat-orange)" onChange={setTorqueNm} />
              <LabSlider label="发动机/电机转速 n" value={convRpm} min={500} max={8000} step={100} unit="RPM" dotColor="var(--cat-blue)" onChange={setConvRpm} />
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 rounded-lg bg-sunken border p-3 sm:p-3.5">
              <div className="min-w-0">
                <div className="text-[11.5px] sm:text-[12px] text-muted-foreground truncate">国际功率 (kW)</div>
                <div className="tabular text-[17px] sm:text-[22px] font-bold text-foreground whitespace-nowrap mt-0.5">
                  {powerKw.toFixed(1)} kW
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[11.5px] sm:text-[12px] text-muted-foreground truncate">公制马力 (PS)</div>
                <div className="tabular text-[17px] sm:text-[22px] font-bold text-foreground whitespace-nowrap mt-0.5">
                  {powerPs.toFixed(0)} PS
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[11.5px] sm:text-[12px] text-muted-foreground truncate">英制马力 (HP)</div>
                <div className="tabular text-[17px] sm:text-[22px] font-bold text-foreground whitespace-nowrap mt-0.5">
                  {powerHp.toFixed(0)} HP
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tool 3: Stopping Distance */}
        <section className="rounded-xl border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b font-semibold text-[15px] text-foreground">
            3. 反应距离与制动距离可视化标尺
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <LabSlider label="行驶车速" value={brakeSpeedKmh} min={30} max={140} step={5} unit="km/h" dotColor="var(--cat-blue)" onChange={setBrakeSpeedKmh} />
              <LabSlider label="驾驶员反应时间" value={reactionSec} min={0.3} max={1.5} step={0.1} formatValue={(v) => `${v.toFixed(1)} 秒`} dotColor="var(--cat-amber)" onChange={setReactionSec} />
            </div>
            <LabSegmentedControl
              label="路面附着条件"
              value={roadMuKey}
              onChange={setRoadMuKey}
              options={[
                { value: 'dry', label: '干沥青 0.85' },
                { value: 'wet', label: '湿雨地 0.50' },
                { value: 'ice', label: '冰雪路 0.20' },
              ]}
            />
            <div className="space-y-2.5 pt-2">
              <div className="h-7 w-full rounded-lg bg-sunken border overflow-hidden flex">
                <div
                  className="h-full flex items-center justify-center text-[11px] font-semibold text-white whitespace-nowrap overflow-hidden transition-all"
                  style={{
                    width: `${reactionWidthPct}%`,
                    backgroundColor: 'var(--cat-amber)',
                  }}
                  title={`反应距离 ${reactionDist.toFixed(1)} m`}
                >
                  {reactionWidthPct >= 20 ? `反应 ${reactionDist.toFixed(1)}m` : ''}
                </div>
                <div
                  className="h-full flex items-center justify-center text-[11px] font-semibold text-white whitespace-nowrap overflow-hidden transition-all"
                  style={{
                    width: `${brakeWidthPct}%`,
                    backgroundColor: 'var(--cat-red)',
                  }}
                  title={`制动距离 ${brakeDist.toFixed(1)} m`}
                >
                  {brakeWidthPct >= 20 ? `制动 ${brakeDist.toFixed(1)}m` : ''}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--cat-amber)' }} />
                  <span>反应距离：<strong className="tabular text-foreground">{reactionDist.toFixed(1)} m</strong></span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--cat-red)' }} />
                  <span>纯制动距离：<strong className="tabular text-foreground">{brakeDist.toFixed(1)} m</strong></span>
                </span>
                <span>
                  总停车距离：<strong className="tabular text-foreground text-[15px]">{totalDist.toFixed(1)} 米</strong>（车速翻倍，纯制动距离变为 <strong className="text-foreground">4 倍</strong>）
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Tool 4: Fuel vs EV Cost */}
        <section className="rounded-xl border bg-card overflow-hidden">
          <div className="px-4 py-3 border-b font-semibold text-[15px] text-foreground">
            4. 油耗 / 电耗每公里行驶成本对比
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-3 p-3 rounded-lg bg-sunken border">
                <LabSlider label="燃油百公里油耗" value={fuelL100} min={4} max={15} step={0.5} unit="L/100km" dotColor="var(--cat-orange)" onChange={setFuelL100} />
                <LabSlider label="汽油单价" value={fuelPrice} min={6} max={10} step={0.2} formatValue={(v) => `¥${v.toFixed(1)}/L`} onChange={setFuelPrice} />
                <div className="text-[13px] text-muted-foreground">
                  每公里油费：<strong className="tabular text-foreground text-[17px]">¥{fuelPerKm.toFixed(2)}</strong>
                </div>
              </div>
              <div className="space-y-3 p-3 rounded-lg bg-sunken border">
                <LabSlider label="纯电百公里电耗" value={evKwh100} min={10} max={26} step={0.5} unit="kWh/100km" dotColor="var(--cat-teal)" onChange={setEvKwh100} />
                <LabSlider label="充电电价" value={evPrice} min={0.3} max={2.2} step={0.1} formatValue={(v) => `¥${v.toFixed(1)}/度`} onChange={setEvPrice} />
                <div className="text-[13px] text-muted-foreground">
                  每公里电费：<strong className="tabular text-foreground text-[17px]">¥{evPerKm.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
