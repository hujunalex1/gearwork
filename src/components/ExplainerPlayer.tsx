import React, { useState, useRef, useMemo } from 'react';
import { Play, Pause, RotateCcw, Captions, ChevronRight, ChevronDown } from 'lucide-react';
import { useRafLoop } from '../hooks/useRafLoop';
import { ExplainerVisuals } from './ExplainerVisuals';
import type { ExplainerCue, LabId } from '../types';

interface ExplainerPlayerProps {
  slug: LabId;
  title: string;
  duration: number;
  cues: ExplainerCue[];
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export const ExplainerPlayer: React.FC<ExplainerPlayerProps> = ({
  slug,
  title,
  duration,
  cues,
}) => {
  const [hasStarted, setHasStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 0.5>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useRafLoop((dt) => {
    setCurrentTime((prev) => {
      const next = prev + dt * speed;
      if (next >= duration) {
        setPlaying(false);
        return duration;
      }
      return next;
    });
  }, playing);

  const activeCueIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < cues.length; i++) {
      if (currentTime >= cues[i].time) idx = i;
    }
    return idx;
  }, [cues, currentTime]);

  const activeCue = cues[activeCueIndex];
  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const handlePlayToggle = () => {
    if (!hasStarted) setHasStarted(true);
    if (currentTime >= duration - 0.05) {
      setCurrentTime(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHasStarted(true);
    setCurrentTime(pct * duration);
  };

  const jumpToCue = (t: number) => {
    setHasStarted(true);
    setCurrentTime(t);
    setPlaying(true);
  };

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 0.5 : 1));
  };

  return (
    <div className="my-6 rounded-xl border bg-card overflow-hidden">
      {/* 16:9 Stage */}
      <div className="relative aspect-video bg-sunken border-b overflow-hidden select-none">
        <ExplainerVisuals slug={slug} progress={progress} cueIndex={activeCueIndex} />

        {/* Poster overlay before first play */}
        {!hasStarted && (
          <div className="absolute inset-0 bg-sunken/95 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
            <div className="text-[12px] font-medium text-muted-foreground mb-1.5">
              原理动画导览
            </div>
            <div className="text-[20px] sm:text-[24px] font-bold text-foreground mb-5 tracking-tight">
              {title}
            </div>
            <button
              type="button"
              onClick={handlePlayToggle}
              className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-[14px] font-medium hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>播放动画讲解 {formatSec(duration)}</span>
            </button>
          </div>
        )}

        {/* Subtitle / caption bar */}
        {hasStarted && showCaptions && activeCue && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[90%] px-3.5 py-1.5 rounded-lg bg-background/90 border text-[13px] leading-5 text-foreground text-center backdrop-blur-xs">
            <span className="font-semibold mr-1.5" style={{ color: 'var(--cat-blue)' }}>
              {activeCue.title}：
            </span>
            <span>{activeCue.text}</span>
          </div>
        )}
      </div>

      {/* Player controls */}
      <div className="px-3.5 py-2.5 flex items-center gap-3 bg-card">
        <button
          type="button"
          onClick={handlePlayToggle}
          className="p-1.5 rounded-md hover:bg-muted text-foreground cursor-pointer"
          aria-label={playing ? '暂停' : '播放'}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <span className="tabular text-[12px] text-muted-foreground shrink-0">
          {formatSec(currentTime)} / {formatSec(duration)}
        </span>

        {/* Progress bar */}
        <div
          ref={barRef}
          onClick={handleSeek}
          className="relative flex-1 h-5 flex items-center cursor-pointer group"
        >
          <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-foreground transition-[width] duration-75"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          {cues.map((c, i) => (
            <span
              key={i}
              title={c.title}
              className="absolute w-1.5 h-1.5 rounded-full bg-background border border-foreground/50 -translate-x-1/2 pointer-events-none"
              style={{ left: `${(c.time / duration) * 100}%` }}
            />
          ))}
          <span
            className="absolute w-3 h-3 rounded-full bg-background border-2 border-foreground -translate-x-1/2 pointer-events-none"
            style={{ left: `${progress * 100}%` }}
          />
        </div>

        <button
          type="button"
          onClick={cycleSpeed}
          className="tabular text-[12px] font-medium px-2 py-0.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
          title="倍速"
        >
          {speed}×
        </button>

        <button
          type="button"
          onClick={() => setShowCaptions((v) => !v)}
          className={`p-1.5 rounded-md cursor-pointer ${
            showCaptions ? 'text-foreground bg-muted' : 'text-muted-foreground hover:bg-muted'
          }`}
          title="字幕开关"
        >
          <Captions className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            setHasStarted(true);
            setCurrentTime(0);
            setPlaying(true);
          }}
          className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
          title="重新播放"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Collapsible timestamped transcript */}
      <div className="border-t bg-card">
        <button
          type="button"
          onClick={() => setShowTranscript((v) => !v)}
          className="w-full px-4 py-2 flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {showTranscript ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
          <span>文字稿与时间节点</span>
        </button>

        {showTranscript && (
          <div className="px-4 pb-3 pt-1 space-y-1.5 border-t bg-sunken/50">
            {cues.map((cue, idx) => {
              const active = idx === activeCueIndex && hasStarted;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToCue(cue.time)}
                  className={`w-full text-left flex items-start gap-3 px-2.5 py-1.5 rounded-lg text-[13px] leading-5 transition-colors cursor-pointer ${
                    active ? 'bg-muted text-foreground' : 'hover:bg-muted/60 text-muted-foreground'
                  }`}
                >
                  <span className="tabular font-medium shrink-0 text-foreground/80">
                    {formatSec(cue.time)}
                  </span>
                  <span>
                    <strong className="text-foreground font-medium mr-1.5">{cue.title}</strong>
                    {cue.text}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
