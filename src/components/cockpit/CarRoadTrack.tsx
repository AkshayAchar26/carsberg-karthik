import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { useCockpit } from '@/src/context/CockpitContext';

/**
 * Scroll-driven vertical Animated Miniature Car Track along the right studio margin (xl+ screens).
 * A top-down sculpted sports car drives down the studio lane as you scroll, brightening
 * headlights while moving and lighting crimson brake taillights when parked.
 */
export function CarRoadTrack() {
  const { driveModeConfig, headlightsOn } = useCockpit();
  const { scrollYProgress, scrollY } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const carTopPercent = useTransform(smoothProgress, [0, 1], ['2%', '86%']);

  const scrollVel = useVelocity(scrollY);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    return scrollVel.on('change', (v) => {
      setIsMoving(Math.abs(v) > 25);
    });
  }, [scrollVel]);

  return (
    <div
      aria-hidden="true"
      className="hidden 2xl:flex fixed right-3 top-24 bottom-24 z-20 w-10 flex-col items-center pointer-events-none select-none"
    >
      {/* Vertical Studio Bay Lane */}
      <div className="relative h-full w-8 rounded-full border border-white/[0.08] bg-[#0E1116]/90 overflow-hidden">
        {/* Center dashed studio bay line */}
        <div
          className="absolute inset-y-4 left-1/2 -translate-x-1/2 w-[1px] opacity-25"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, #ffffff 0px, #ffffff 6px, transparent 6px, transparent 14px)',
          }}
        />

        {/* Animated Top-Down Sports Car Driving Down the Lane */}
        <motion.div
          style={{ top: carTopPercent }}
          className="absolute left-1/2 -translate-x-1/2 w-7 flex flex-col items-center will-change-transform"
        >
          {/* Rear Crimson Brake / Taillight Glow */}
          <div
            className="h-2.5 w-5 rounded-full blur-[4px] -mb-1 transition-opacity duration-200"
            style={{
              backgroundColor: '#1B897E',
              opacity: isMoving ? 0.35 : 0.9,
            }}
          />

          {/* Sculpted Top-Down Car Mini SVG */}
          <svg viewBox="0 0 36 68" className="w-6 h-11 drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]" fill="none">
            <path
              d="M11 4 Q18 1 25 4 Q30 7 31 15 L32 52 Q31 61 25 64 Q18 66 11 64 Q5 61 4 52 L5 15 Q6 7 11 4 Z"
              fill="#181D26"
              stroke={driveModeConfig.ambientHex}
              strokeOpacity="0.6"
              strokeWidth="1.2"
            />
            {/* Cabin Glass */}
            <path
              d="M10 20 Q18 17 26 20 L27 42 Q18 45 9 42 Z"
              fill="#090B0E"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="0.9"
            />
            {/* Taillights (top since car drives downward) */}
            <line x1="9" y1="6" x2="27" y2="6" stroke="#1B897E" strokeWidth="2" strokeLinecap="round" />
            {/* Headlights (bottom facing direction of travel) */}
            <line x1="8" y1="62" x2="14" y2="63.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <line x1="22" y1="63.5" x2="28" y2="62" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Forward LED Headlight Cones */}
          <div
            className="h-8 w-7 -mt-1 transition-opacity duration-300"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 100%)',
              clipPath: 'polygon(22% 0%, 78% 0%, 100% 100%, 0% 100%)',
              opacity: headlightsOn ? (isMoving ? 0.95 : 0.55) : 0.1,
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}
