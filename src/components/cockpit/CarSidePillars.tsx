import React from 'react';
import { motion } from 'motion/react';
import { useCockpit } from '@/src/context/CockpitContext';

/**
 * Subtle automotive cabin frame framing the viewport on desktop:
 * - Sculpted left & right windshield A-pillar trim accents
 * - Toggleable overhead studio LED headlight / inspection beam wash
 */
export function CarSidePillars() {
  const { driveModeConfig, headlightsOn } = useCockpit();

  return (
    <>
      {/* Left Windshield A-Pillar Ambient Trim (Desktop) */}
      <div
        aria-hidden="true"
        className="hidden xl:block pointer-events-none fixed left-0 top-16 bottom-16 z-20 w-[3px]"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${driveModeConfig.ambientHex}55 30%, ${driveModeConfig.ambientHex}25 70%, transparent 100%)`,
          transition: 'background 0.35s ease',
        }}
      />

      {/* Right Windshield A-Pillar Ambient Trim (Desktop) */}
      <div
        aria-hidden="true"
        className="hidden xl:block pointer-events-none fixed right-0 top-16 bottom-16 z-20 w-[3px]"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${driveModeConfig.ambientHex}55 30%, ${driveModeConfig.ambientHex}25 70%, transparent 100%)`,
          transition: 'background 0.35s ease',
        }}
      />

      {/* Toggleable Studio High-Beam / Overhead Hex Inspection Glow */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: headlightsOn ? 1 : 0 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none fixed top-16 inset-x-0 z-10 h-44"
        style={{
          background: `radial-gradient(62% 100% at 50% 0%, ${driveModeConfig.ambientSoft} 0%, rgba(255,255,255,0.03) 45%, transparent 100%)`,
        }}
      />
    </>
  );
}
