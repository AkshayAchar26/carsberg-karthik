import React, { useCallback, useEffect, useState } from 'react';
import { Power, SkipForward } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCockpit } from '@/src/context/CockpitContext';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';
import { SafeImage } from '@/src/components/shared/SafeImage';

type EntryStage = 'ready' | 'igniting' | 'opening' | 'done';

/**
 * Full-viewport "Entering Into the Car" animation sequence.
 * 1. Presents sculpted dark carbon coupe doors with LED puddle accent & Push-to-Start button.
 * 2. Auto-ignites gracefully after 1.1s (or immediately on click) -> tachometer sweeps 0->8k RPM.
 * 3. Left & right coupe doors swing open in 3D perspective while camera pushes smoothly
 *    into the driver's seat looking through the windshield into the CARSBERG Mysuru bay.
 */
export function CarEntrySequence() {
  const { entryOpen, entrySessionId, finishCarEntry } = useCockpit();
  const prefersReduced = useReducedMotion();
  const [stage, setStage] = useState<EntryStage>('ready');

  const triggerIgnition = useCallback(() => {
    setStage((current) => {
      if (current !== 'ready') return current;
      return 'igniting';
    });
  }, []);

  // Reset stage whenever replayed
  useEffect(() => {
    if (!entryOpen) return;
    if (prefersReduced) {
      finishCarEntry();
      return;
    }
    setStage('ready');

    // Auto-start entry smoothly so first-time visitors experience stepping into the car immediately
    const autoTimer = window.setTimeout(() => {
      triggerIgnition();
    }, 950);

    return () => window.clearTimeout(autoTimer);
  }, [entryOpen, entrySessionId, prefersReduced, finishCarEntry, triggerIgnition]);

  // Choreograph ignition -> door open -> enter driver seat
  useEffect(() => {
    if (!entryOpen) return;

    if (stage === 'igniting') {
      const openTimer = window.setTimeout(() => {
        setStage('opening');
      }, 480);
      return () => window.clearTimeout(openTimer);
    }

    if (stage === 'opening') {
      const finishTimer = window.setTimeout(() => {
        setStage('done');
        finishCarEntry();
      }, 1050);
      return () => window.clearTimeout(finishTimer);
    }
  }, [stage, entryOpen, finishCarEntry]);

  return (
    <AnimatePresence>
      {entryOpen && !prefersReduced && (
        <motion.div
          key={`car-entry-${entrySessionId}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: STUDIO_EASE }}
          className="fixed inset-0 z-[90] overflow-hidden bg-[#060709]"
          style={{ perspective: '1500px' }}
          role="dialog"
          aria-modal="true"
          aria-label="Entering CARSBERG cockpit"
        >
          {/* Driver POV Cabin Backdrop that zooms smoothly forward as doors part */}
          <motion.div
            initial={{ scale: 1.18, opacity: 0.35 }}
            animate={
              stage === 'opening'
                ? { scale: 1.0, opacity: 1 }
                : stage === 'igniting'
                  ? { scale: 1.12, opacity: 0.72 }
                  : { scale: 1.18, opacity: 0.32 }
            }
            transition={{ duration: 1.05, ease: STUDIO_EASE }}
            className="absolute inset-0"
          >
            <SafeImage
              src="/src/assets/images/cockpit_driver_entry_1795796506483.jpg"
              alt="Stepping into the CARSBERG cockpit looking out into the detailing bay"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/30 to-[#0B0D10]/60" />
          </motion.div>

          {/* Left Frameless Carbon Coupe Door */}
          <motion.div
            initial={{ x: '0%', rotateY: 0 }}
            animate={
              stage === 'opening'
                ? { x: '-105%', rotateY: -62 }
                : { x: '0%', rotateY: 0 }
            }
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="absolute inset-y-0 left-0 w-1/2 carbon-weave border-r border-white/[0.12] shadow-[20px_0_60px_rgba(0,0,0,0.85)] flex items-center justify-end pr-6 sm:pr-12"
          >
            {/* Sculpted Door Accent Line & Handle */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white/[0.04] to-transparent" />
            <motion.div
              initial={{ scaleX: 0, opacity: 0.2 }}
              animate={{
                scaleX: stage === 'igniting' || stage === 'opening' ? 1 : 0.35,
                opacity: stage === 'igniting' || stage === 'opening' ? 1 : 0.45,
              }}
              transition={{ duration: 0.4, ease: STUDIO_EASE }}
              style={{ transformOrigin: 'right center' }}
              className="w-28 sm:w-48 h-[2px] bg-gradient-to-l from-[#1B897E] via-[#1B897E]/80 to-transparent shadow-[0_0_18px_rgba(27,137,126,0.75)]"
            />
          </motion.div>

          {/* Right Frameless Carbon Coupe Door */}
          <motion.div
            initial={{ x: '0%', rotateY: 0 }}
            animate={
              stage === 'opening'
                ? { x: '105%', rotateY: 62 }
                : { x: '0%', rotateY: 0 }
            }
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'right center' }}
            className="absolute inset-y-0 right-0 w-1/2 carbon-weave border-l border-white/[0.12] shadow-[-20px_0_60px_rgba(0,0,0,0.85)] flex items-center justify-start pl-6 sm:pl-12"
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white/[0.04] to-transparent" />
            <motion.div
              initial={{ scaleX: 0, opacity: 0.2 }}
              animate={{
                scaleX: stage === 'igniting' || stage === 'opening' ? 1 : 0.35,
                opacity: stage === 'igniting' || stage === 'opening' ? 1 : 0.45,
              }}
              transition={{ duration: 0.4, ease: STUDIO_EASE }}
              style={{ transformOrigin: 'left center' }}
              className="w-28 sm:w-48 h-[2px] bg-gradient-to-r from-[#1B897E] via-[#1B897E]/80 to-transparent shadow-[0_0_18px_rgba(27,137,126,0.75)]"
            />
          </motion.div>

          {/* Center Ignition Push-Button & Digital Gauge Sweep */}
          <motion.div
            initial={{ opacity: 1, scale: 1 }}
            animate={
              stage === 'opening'
                ? { opacity: 0, scale: 1.25 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.45, ease: STUDIO_EASE }}
            className="relative z-20 flex h-full flex-col items-center justify-center px-4 text-center"
          >
            <div className="mb-8 space-y-2">
              <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-[0.14em] text-white">
                CARSBERG
              </div>
              <div className="text-xs font-medium tracking-[0.2em] text-[#9BA3B0]">
                THE CAR DETAILING STUDIO · MYSURU
              </div>
            </div>

            {/* Interactive Brushed-Metal Ignition Ring + Sweeping Tachometer Arc */}
            <button
              type="button"
              onClick={triggerIgnition}
              aria-label="Start engine and enter CARSBERG cabin"
              className="group relative flex h-40 w-40 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B897E]"
            >
              {/* Outer Tachometer Sweep SVG */}
              <svg
                viewBox="0 0 160 160"
                className="absolute inset-0 h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke={stage === 'igniting' ? '#1B897E' : '#EDB635'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 72}
                  initial={{ strokeDashoffset: 2 * Math.PI * 72 }}
                  animate={{
                    strokeDashoffset:
                      stage === 'igniting' || stage === 'opening'
                        ? 0
                        : 2 * Math.PI * 72 * 0.25,
                  }}
                  transition={{
                    duration: stage === 'igniting' ? 0.42 : 0.9,
                    ease: STUDIO_EASE,
                  }}
                />
              </svg>

              {/* Machined Inner Push-Start Cap */}
              <span className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#1A2422] to-[#0D1210] border border-[#C9E5D9]/[0.2] shadow-[0_0_36px_rgba(27,137,126,0.3)] transition-transform duration-200 group-hover:scale-[1.04] group-active:scale-95">
                <Power
                  className={`h-6 w-6 mb-1.5 transition-colors duration-200 ${
                    stage === 'igniting' ? 'text-[#1B897E]' : 'text-white group-hover:text-[#1B897E]'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-display text-[11px] font-bold tracking-[0.12em] text-white">
                  {stage === 'igniting' ? 'IGNITION' : 'ENTER CAR'}
                </span>
                <span className="font-mono-num text-[10px] text-[#9BA3B0] mt-0.5">
                  {stage === 'igniting' ? '8,000 RPM' : 'PUSH START'}
                </span>
              </span>
            </button>
          </motion.div>

          {/* Skip Control */}
          <button
            type="button"
            onClick={finishCarEntry}
            className="absolute bottom-6 right-6 z-30 inline-flex items-center gap-1.5 rounded-[8px] border border-white/[0.14] bg-[#0B0D10]/85 px-3.5 py-2 text-xs font-medium text-[#D1D5DB] hover:border-white/30 hover:text-white transition-colors cursor-pointer"
          >
            <span>Skip Entry</span>
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
