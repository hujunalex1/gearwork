import React from 'react';

interface LabSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  formatValue?: (val: number) => string;
  dotColor?: string;
  onChange: (val: number) => void;
}

export const LabSlider: React.FC<LabSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  formatValue,
  dotColor,
  onChange,
}) => {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  const display = formatValue ? formatValue(value) : `${value}${unit ? `\u00A0${unit}` : ''}`;

  return (
    <div className="flex flex-col justify-between gap-1">
      <div className="flex items-start justify-between gap-2 text-[13px]">
        <div className="flex items-center gap-1.5 text-foreground font-medium min-w-0 leading-5">
          {dotColor && (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: dotColor }}
            />
          )}
          <span>{label}</span>
        </div>
        <span className="tabular text-[13px] leading-5 text-muted-foreground whitespace-nowrap shrink-0">
          {display}
        </span>
      </div>
      <input
        type="range"
        className="gw-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--slider-pct': `${pct}%` } as React.CSSProperties}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
};

interface LabSwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const LabSwitch: React.FC<LabSwitchProps> = ({
  label,
  description,
  checked,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-foreground">{label}</div>
        {description && (
          <div className="text-[12px] text-faint-foreground mt-0.5">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
          checked ? 'bg-primary border-transparent' : 'bg-muted border-input'
        }`}
      >
        <span
          className="inline-block h-4 w-4 rounded-full transition-transform duration-150 shadow-xs"
          style={{
            transform: checked ? 'translateX(23px)' : 'translateX(3px)',
            backgroundColor: checked ? 'var(--primary-foreground)' : 'var(--foreground)',
          }}
        />
      </button>
    </div>
  );
};

interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface LabSegmentedControlProps<T extends string> {
  label?: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function LabSegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: LabSegmentedControlProps<T>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {label && <span className="text-[13px] font-medium text-foreground">{label}</span>}
      <div className="inline-flex flex-wrap rounded-lg bg-muted p-0.5 border">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${
                active
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
