import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ServiceCategory } from '@/src/types/carsberg';

export type DriveModeKey = 'wash' | 'polish' | 'ceramic' | 'ppf';

export type CarPaintKey = 'turquoise' | 'obsidian' | 'crimson' | 'graphite' | 'stealth';

export interface CarPaintConfig {
  key: CarPaintKey;
  label: string;
  hex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export const CAR_PAINTS: Record<CarPaintKey, CarPaintConfig> = {
  turquoise: {
    key: 'turquoise',
    label: 'CARSBERG Turquoise',
    hex: '#12b5a8',
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  },
  crimson: {
    key: 'crimson',
    label: 'Racing Crimson',
    hex: '#C81016',
    metalness: 0.68,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  },
  graphite: {
    key: 'graphite',
    label: 'Titanium Silver',
    hex: '#8A96A8',
    metalness: 0.88,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  },
  obsidian: {
    key: 'obsidian',
    label: 'Obsidian Gloss',
    hex: '#202633',
    metalness: 0.82,
    roughness: 0.13,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  },
  stealth: {
    key: 'stealth',
    label: 'Stealth Matte PPF',
    hex: '#363E4D',
    metalness: 0.42,
    roughness: 0.42,
    clearcoat: 0.16,
    clearcoatRoughness: 0.48,
  },
};

export interface DriveModeConfig {
  key: DriveModeKey;
  label: string;
  shortLabel: string;
  ambientHex: string;
  ambientSoft: string;
  targetCategory: ServiceCategory;
  description: string;
}

export const DRIVE_MODES: Record<DriveModeKey, DriveModeConfig> = {
  wash: {
    key: 'wash',
    label: 'Foam Wash',
    shortLabel: 'Wash',
    ambientHex: '#8CB7AE',
    ambientSoft: 'rgba(140, 183, 174, 0.25)',
    targetCategory: 'Car Wash',
    description: 'Purified RO water & pH-neutral snow-foam bay mode',
  },
  polish: {
    key: 'polish',
    label: 'Sport Polish',
    shortLabel: 'Polish',
    ambientHex: '#1B897E',
    ambientSoft: 'rgba(27, 137, 126, 0.28)',
    targetCategory: 'Exterior Detailing',
    description: 'Multi-stage paint correction & swirl-free gloss mode',
  },
  ceramic: {
    key: 'ceramic',
    label: 'Reserve Ceramic',
    shortLabel: 'Ceramic',
    ambientHex: '#EDB635',
    ambientSoft: 'rgba(237, 182, 53, 0.28)',
    targetCategory: 'Ceramic Coating',
    description: '9H & 5-Year Graphene hydrophobic shield mode',
  },
  ppf: {
    key: 'ppf',
    label: 'Armor PPF',
    shortLabel: 'PPF',
    ambientHex: '#C9E5D9',
    ambientSoft: 'rgba(201, 229, 217, 0.24)',
    targetCategory: 'Paint Protection',
    description: '8-mil self-healing aliphatic TPU impact defense',
  },
};

export const CAR_ROUTE_GEARS = [
  { gear: '1', label: 'Home', path: '/' },
  { gear: '2', label: 'Services', path: '/services' },
  { gear: '3', label: 'Gallery', path: '/gallery' },
  { gear: '4', label: 'Products', path: '/products' },
  { gear: '5', label: 'Offers', path: '/offers' },
  { gear: '6', label: 'About', path: '/about' },
  { gear: '7', label: 'Contact', path: '/contact' },
] as const;

interface CockpitContextValue {
  driveMode: DriveModeKey;
  driveModeConfig: DriveModeConfig;
  setDriveMode: (mode: DriveModeKey) => void;
  paintFinish: CarPaintKey;
  setPaintFinish: (paint: CarPaintKey) => void;
  shieldExploded: boolean;
  setShieldExploded: (exploded: boolean) => void;
  toggleShieldExploded: () => void;
  entryOpen: boolean;
  entrySessionId: number;
  finishCarEntry: () => void;
  replayCarEntry: () => void;
  /** Live steering wheel rotation angle in degrees (-34 to +34) */
  steerAngle: number;
  steerToward: (angle: number) => void;
  /** Live engine RPM (950 idle up to 7800 redline) */
  rpm: number;
  blipRpm: (peak?: number) => void;
  /** Studio inspection high-beams toggle */
  headlightsOn: boolean;
  setHeadlightsOn: (on: boolean) => void;
  toggleHeadlights: () => void;
  /** Active 3D scroll choreography chapter ID */
  activeChapter: string;
  setActiveChapter: (chapter: string) => void;
}

const CockpitContext = createContext<CockpitContextValue | null>(null);

export function CockpitProvider({ children }: { children: React.ReactNode }) {
  const [driveMode, setDriveModeState] = useState<DriveModeKey>('polish');
  const [paintFinish, setPaintFinishState] = useState<CarPaintKey>('turquoise');
  const [shieldExploded, setShieldExplodedState] = useState<boolean>(false);
  const [entryOpen, setEntryOpen] = useState<boolean>(true);
  const [entrySessionId, setEntrySessionId] = useState<number>(1);
  const [steerAngle, setSteerAngle] = useState<number>(0);
  const [rpm, setRpm] = useState<number>(950);
  const [headlightsOn, setHeadlightsOn] = useState<boolean>(false);
  const [activeChapter, setActiveChapter] = useState<string>('hero');

  const rpmResetRef = useRef<number | null>(null);
  const steerResetRef = useRef<number | null>(null);

  const driveModeConfig = DRIVE_MODES[driveMode];

  // Sync interior ambient LED strip CSS variables with active Drive Mode
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--cabin-ambient', driveModeConfig.ambientHex);
    root.style.setProperty('--cabin-ambient-soft', driveModeConfig.ambientSoft);
  }, [driveModeConfig]);

  const blipRpm = useCallback((peak = 5400) => {
    setRpm(peak);
    if (rpmResetRef.current) {
      window.clearTimeout(rpmResetRef.current);
    }
    rpmResetRef.current = window.setTimeout(() => {
      setRpm(950);
    }, 420);
  }, []);

  const steerToward = useCallback((angle: number) => {
    const clamped = Math.max(-34, Math.min(34, angle));
    setSteerAngle(clamped);
    if (steerResetRef.current) {
      window.clearTimeout(steerResetRef.current);
    }
    if (clamped !== 0) {
      steerResetRef.current = window.setTimeout(() => {
        setSteerAngle(0);
      }, 650);
    }
  }, []);

  const setDriveMode = useCallback(
    (mode: DriveModeKey) => {
      setDriveModeState(mode);
      blipRpm(6200);
    },
    [blipRpm]
  );

  const setPaintFinish = useCallback(
    (paint: CarPaintKey) => {
      setPaintFinishState(paint);
      blipRpm(4400);
    },
    [blipRpm]
  );

  const setShieldExploded = useCallback(
    (exploded: boolean) => {
      setShieldExplodedState(exploded);
      blipRpm(5200);
    },
    [blipRpm]
  );

  const toggleShieldExploded = useCallback(() => {
    setShieldExplodedState((prev) => !prev);
    blipRpm(5200);
  }, [blipRpm]);

  const finishCarEntry = useCallback(() => {
    setEntryOpen(false);
    blipRpm(4200);
  }, [blipRpm]);

  const replayCarEntry = useCallback(() => {
    setEntrySessionId((id) => id + 1);
    setEntryOpen(true);
    blipRpm(7400);
  }, [blipRpm]);

  const toggleHeadlights = useCallback(() => {
    setHeadlightsOn((prev) => !prev);
  }, []);

  useEffect(() => {
    return () => {
      if (rpmResetRef.current) window.clearTimeout(rpmResetRef.current);
      if (steerResetRef.current) window.clearTimeout(steerResetRef.current);
    };
  }, []);

  return (
    <CockpitContext.Provider
      value={{
        driveMode,
        driveModeConfig,
        setDriveMode,
        paintFinish,
        setPaintFinish,
        shieldExploded,
        setShieldExploded,
        toggleShieldExploded,
        entryOpen,
        entrySessionId,
        finishCarEntry,
        replayCarEntry,
        steerAngle,
        steerToward,
        rpm,
        blipRpm,
        headlightsOn,
        setHeadlightsOn,
        toggleHeadlights,
        activeChapter,
        setActiveChapter,
      }}
    >
      {children}
    </CockpitContext.Provider>
  );
}

export function useCockpit() {
  const ctx = useContext(CockpitContext);
  if (!ctx) {
    throw new Error('useCockpit must be used within CockpitProvider');
  }
  return ctx;
}
