import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Tooltip } from 'antd';
import { ChevronDown, ChevronUp, Layers, Lightbulb, Power } from 'lucide-react';
import { motion, useScroll, useSpring, useVelocity } from 'motion/react';
import {
  CAR_PAINTS,
  CAR_ROUTE_GEARS,
  DRIVE_MODES,
  useCockpit,
  type CarPaintKey,
  type DriveModeKey,
} from '@/src/context/CockpitContext';
import { cn } from '@/src/lib/utils';

const MODE_KEYS: DriveModeKey[] = ['wash', 'polish', 'ceramic', 'ppf'];
const PAINT_KEYS: CarPaintKey[] = ['turquoise', 'obsidian', 'crimson', 'graphite', 'stealth'];

/**
 * Unified Collapsible Automotive Cockpit Dashboard Dock (Desktop lg+).
 * Directly controls both site navigation AND the live 3D WebGL studio car:
 * - Rotating flat-bottom steering wheel & paddle shifters (turns 3D front wheels + shifts pages)
 * - Live scroll-reactive RPM & Speedometer cluster dials
 * - Live 3D Paint Finish swatches & PPF/Ceramic Shield Explode toggle
 * - Drive Mode ambient bay selector, Headlight beams, and Push-to-Start ignition
 */
export function CockpitDashboard() {
  const {
    driveMode,
    driveModeConfig,
    setDriveMode,
    paintFinish,
    setPaintFinish,
    shieldExploded,
    toggleShieldExploded,
    replayCarEntry,
    steerAngle,
    steerToward,
    rpm,
    blipRpm,
    headlightsOn,
    toggleHeadlights,
  } = useCockpit();

  const navigate = useNavigate();
  const location = useLocation();
  const [minimized, setMinimized] = useState(false);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 120, damping: 24 });

  const [speedKmh, setSpeedKmh] = useState(0);
  const [scrollRpmBoost, setScrollRpmBoost] = useState(0);
  const lastRouteRef = useRef(location.pathname);

  useEffect(() => {
    if (lastRouteRef.current !== location.pathname) {
      lastRouteRef.current = location.pathname;
      blipRpm(6400);
    }
  }, [location.pathname, blipRpm]);

  useEffect(() => {
    return smoothVelocity.on('change', (vel) => {
      const absVel = Math.abs(vel);
      const kmh = Math.min(188, Math.round(absVel / 18));
      const rpmAdd = Math.min(5800, Math.round(absVel * 2.1));
      setSpeedKmh(kmh);
      setScrollRpmBoost(rpmAdd);
    });
  }, [smoothVelocity]);

  const effectiveRpm = Math.min(8000, Math.max(rpm, 950 + scrollRpmBoost));
  const rpmFraction = effectiveRpm / 8000;
  const speedFraction = speedKmh / 188;

  const currentGearIdx = Math.max(
    0,
    CAR_ROUTE_GEARS.findIndex((item) =>
      item.path === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(item.path)
    )
  );
  const currentGear = CAR_ROUTE_GEARS[currentGearIdx] || CAR_ROUTE_GEARS[0];

  const handlePaddleShift = (direction: -1 | 1) => {
    const nextIdx =
      (currentGearIdx + direction + CAR_ROUTE_GEARS.length) % CAR_ROUTE_GEARS.length;
    steerToward(direction * 26);
    blipRpm(6900);
    navigate(CAR_ROUTE_GEARS[nextIdx].path);
  };

  const handleModeSelect = (key: DriveModeKey) => {
    setDriveMode(key);
    steerToward(key === 'wash' || key === 'polish' ? -14 : 14);
    if (location.pathname === '/services') {
      navigate(`/services?category=${encodeURIComponent(DRIVE_MODES[key].targetCategory)}`);
    }
  };

  const gaugeRadius = 19;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const arcSpan = gaugeCirc * 0.72;

  return (
    <aside
      aria-label="Interactive car cockpit dashboard"
      className="hidden lg:block fixed bottom-0 inset-x-0 z-30 pointer-events-none"
    >
      <div className="ambient-led-line h-[2px] w-full opacity-90" />

      <div className="pointer-events-auto bg-[#0E131D]/78 border-t border-white/[0.14] shadow-[0_-12px_36px_rgba(0,0,0,0.45)]">
        <div
          className={cn(
            'mx-auto max-w-[1320px] px-4 xl:px-6 transition-all duration-200 flex items-center justify-between gap-3',
            minimized ? 'h-11' : 'h-[72px]'
          )}
        >
          {/* LEFT: Rotating Flat-Bottom Steering Wheel + Paddle Shifters + Gear */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!minimized && (
              <div className="flex items-center gap-1">
                <Tooltip title="Downshift to previous page" placement="top">
                  <button
                    type="button"
                    onClick={() => handlePaddleShift(-1)}
                    aria-label="Shift down to previous page"
                    className="h-8 w-6 rounded-[6px] border border-white/[0.12] bg-[#121716] font-mono-num text-sm font-bold text-[#9BA3B0] hover:border-[#1B897E] hover:text-white transition-colors cursor-pointer"
                  >
                    −
                  </button>
                </Tooltip>

                <Tooltip title="Turn steering wheel (rotates 3D car front wheels)" placement="top">
                  <motion.button
                    type="button"
                    onClick={() => {
                      steerToward(steerAngle >= 0 ? -24 : 24);
                      blipRpm(4800);
                    }}
                    animate={{ rotate: steerAngle }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    aria-label="Interactive steering wheel"
                    className="relative flex h-12 w-12 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B897E]"
                  >
                    <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" aria-hidden="true">
                      <path
                        d="M15 47 A24 24 0 1 1 49 47 L42 52 Q32 54 22 52 Z"
                        stroke="#2A303C"
                        strokeWidth="5.5"
                        fill="none"
                      />
                      <path
                        d="M15 47 A24 24 0 1 1 49 47 L42 52 Q32 54 22 52 Z"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1"
                        fill="none"
                      />
                      <rect
                        x="30"
                        y="5"
                        width="4"
                        height="6"
                        rx="1.5"
                        fill={driveModeConfig.ambientHex}
                      />
                      <line x1="11" y1="32" x2="24" y2="32" stroke="#374151" strokeWidth="4" strokeLinecap="round" />
                      <line x1="40" y1="32" x2="53" y2="32" stroke="#374151" strokeWidth="4" strokeLinecap="round" />
                      <line x1="32" y1="40" x2="32" y2="51" stroke="#374151" strokeWidth="4" strokeLinecap="round" />
                      <circle cx="32" cy="32" r="9" fill="#111419" stroke="rgba(255,255,255,0.25)" strokeWidth="1.4" />
                      <circle cx="32" cy="32" r="3" fill={driveModeConfig.ambientHex} />
                    </svg>
                  </motion.button>
                </Tooltip>

                <Tooltip title="Upshift to next page" placement="top">
                  <button
                    type="button"
                    onClick={() => handlePaddleShift(1)}
                    aria-label="Shift up to next page"
                    className="h-8 w-6 rounded-[6px] border border-white/[0.12] bg-[#121716] font-mono-num text-sm font-bold text-[#9BA3B0] hover:border-[#1B897E] hover:text-white transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </Tooltip>
              </div>
            )}

            <div className="flex items-center gap-2 pl-0.5">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-[6px] font-display text-xs font-extrabold text-white border border-white/[0.16]"
                style={{ backgroundColor: `${driveModeConfig.ambientHex}28` }}
              >
                {currentGear.gear}
              </span>
              <div className="leading-tight">
                <div className="text-xs font-bold text-white whitespace-nowrap">
                  {currentGear.label}
                </div>
                {!minimized && (
                  <div className="text-[11px] text-[#9BA3B0] whitespace-nowrap">
                    {driveModeConfig.shortLabel} Mode
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CENTER-LEFT: Compact Dual Live Gauges (RPM + Speed) */}
          {!minimized && (
            <div className="hidden xl:flex items-center gap-4 px-3 py-1 rounded-[10px] bg-[#090B0E] border border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="relative h-11 w-11 flex items-center justify-center">
                  <svg viewBox="0 0 48 48" className="h-11 w-11 rotate-[140deg]" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r={gaugeRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="3"
                      strokeDasharray={`${arcSpan} ${gaugeCirc}`}
                      strokeLinecap="round"
                    />
                    <motion.circle
                      cx="24"
                      cy="24"
                      r={gaugeRadius}
                      fill="none"
                      stroke={effectiveRpm > 5800 ? '#E68D33' : driveModeConfig.ambientHex}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray={`${arcSpan} ${gaugeCirc}`}
                      animate={{ strokeDashoffset: arcSpan * (1 - rpmFraction) }}
                      transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                    />
                  </svg>
                  <span className="absolute font-mono-num text-[9px] font-bold text-white">
                    {(effectiveRpm / 1000).toFixed(1)}k
                  </span>
                </div>
                <div className="leading-tight">
                  <div className="font-mono-num text-[9px] text-[#9BA3B0]">RPM</div>
                  <div className="font-mono-num text-[11px] font-semibold text-[#F2F4F7] w-10">
                    {effectiveRpm}
                  </div>
                </div>
              </div>

              <span className="h-6 w-[1px] bg-white/[0.08]" aria-hidden="true" />

              <div className="flex items-center gap-2">
                <div className="relative h-11 w-11 flex items-center justify-center">
                  <svg viewBox="0 0 48 48" className="h-11 w-11 rotate-[140deg]" aria-hidden="true">
                    <circle
                      cx="24"
                      cy="24"
                      r={gaugeRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="3"
                      strokeDasharray={`${arcSpan} ${gaugeCirc}`}
                      strokeLinecap="round"
                    />
                    <motion.circle
                      cx="24"
                      cy="24"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#F2F4F7"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeDasharray={`${arcSpan} ${gaugeCirc}`}
                      animate={{ strokeDashoffset: arcSpan * (1 - speedFraction) }}
                      transition={{ type: 'spring', stiffness: 150, damping: 24 }}
                    />
                  </svg>
                  <span className="absolute font-mono-num text-[9px] font-bold text-white">
                    {speedKmh}
                  </span>
                </div>
                <div className="leading-tight">
                  <div className="font-mono-num text-[9px] text-[#9BA3B0]">KM/H</div>
                  <div className="font-mono-num text-[11px] font-semibold text-[#F2F4F7] w-11">
                    {speedKmh > 0 ? 'DRIVE' : 'BAY'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CENTER: 3D Paint Finish Swatches + PPF Shield Layer Toggle */}
          {!minimized && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] bg-[#0B0D10] border border-white/[0.08]">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9BA3B0] whitespace-nowrap">
                Paint
              </span>
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="3D car paint finish">
                {PAINT_KEYS.map((key) => {
                  const cfg = CAR_PAINTS[key];
                  const active = paintFinish === key;
                  return (
                    <Tooltip key={key} title={cfg.label} placement="top">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={cfg.label}
                        onClick={() => setPaintFinish(key)}
                        className={cn(
                          'h-5 w-5 rounded-full border transition-transform cursor-pointer',
                          active
                            ? 'scale-110 border-white ring-2 ring-[#1B897E]/80'
                            : 'border-white/30 hover:scale-105'
                        )}
                        style={{ backgroundColor: cfg.hex }}
                      />
                    </Tooltip>
                  );
                })}
              </div>

              <span className="h-4 w-[1px] bg-white/[0.1] mx-0.5" aria-hidden="true" />

              <Tooltip title="Toggle 3D PPF & 9H Ceramic Shield Layer Explode" placement="top">
                <button
                  type="button"
                  onClick={toggleShieldExploded}
                  aria-pressed={shieldExploded}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap',
                    shieldExploded
                      ? 'bg-[#EDB635]/20 text-[#EDB635] border border-[#EDB635]/50'
                      : 'text-[#9BA3B0] hover:text-white border border-transparent hover:border-white/[0.12]'
                  )}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PPF Layer</span>
                </button>
              </Tooltip>
            </div>
          )}

          {/* CENTER-RIGHT: Drive Mode Selector */}
          <div
            className="flex items-center gap-1 rounded-[8px] bg-[#0B0D10] p-1 border border-white/[0.08]"
            role="radiogroup"
            aria-label="Cabin drive mode ambient lighting"
          >
            {MODE_KEYS.map((modeKey) => {
              const cfg = DRIVE_MODES[modeKey];
              const active = driveMode === modeKey;
              return (
                <button
                  key={modeKey}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleModeSelect(modeKey)}
                  className={cn(
                    'relative px-2.5 py-1 text-xs font-medium rounded-[6px] transition-colors cursor-pointer whitespace-nowrap',
                    active ? 'text-white' : 'text-[#9BA3B0] hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="cockpit-drive-mode"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-[6px] bg-white/[0.12] border border-white/[0.16]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: cfg.ambientHex }}
                      aria-hidden="true"
                    />
                    {cfg.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Headlight Beams + Ignition Push-Start + Collapse Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Tooltip
              title={headlightsOn ? 'Dim 3D LED headlamps' : 'Ignite 3D LED headlamps'}
              placement="top"
            >
              <button
                type="button"
                onClick={toggleHeadlights}
                aria-pressed={headlightsOn}
                aria-label="Toggle 3D car headlamps"
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-[7px] border transition-colors cursor-pointer',
                  headlightsOn
                    ? 'border-[#EDB635]/60 bg-[#EDB635]/15 text-[#EDB635]'
                    : 'border-white/[0.12] bg-[#121716] text-[#9BA3B0] hover:text-white'
                )}
              >
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
              </button>
            </Tooltip>

            <Tooltip title="Replay 3D car door entry & ignition" placement="top">
              <button
                type="button"
                onClick={replayCarEntry}
                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-[#1B897E]/55 bg-[#1B897E]/20 px-2.5 text-xs font-bold text-white hover:bg-[#1B897E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start</span>
              </button>
            </Tooltip>

            <Tooltip title={minimized ? 'Expand cockpit dock' : 'Minimize cockpit dock'} placement="topRight">
              <button
                type="button"
                onClick={() => setMinimized((m) => !m)}
                aria-label={minimized ? 'Expand cockpit dock' : 'Minimize cockpit dock'}
                className="flex h-8 w-8 items-center justify-center rounded-[7px] border border-white/[0.1] bg-[#15181D] text-[#9BA3B0] hover:text-white transition-colors cursor-pointer"
              >
                {minimized ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </aside>
  );
}
