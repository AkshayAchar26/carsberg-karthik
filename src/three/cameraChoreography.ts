import * as THREE from 'three';

export interface CameraChapterKeyframe {
  id: string;
  scrollAt: number;
  label: string;
  shortTitle: string;
  /** Camera position in world space */
  pos: [number, number, number];
  /** Camera look-at target in world space */
  lookAt: [number, number, number];
  /** Natural shield lift amount (0..1) for this scroll chapter */
  autoShield: number;
}

/**
 * Scroll-driven cinematic 3D camera choreography modeled after msport-raptor.com.
 * As the visitor scrolls down the CARSBERG Home experience (0.0 -> 1.0), the
 * camera smoothly orbits, dives, and elevates around the live 3D car to highlight
 * each detailing discipline in sequence.
 */
export const CAMERA_CHAPTERS: CameraChapterKeyframe[] = [
  {
    id: 'hero',
    scrollAt: 0.0,
    label: '01 ARRIVAL',
    shortTitle: 'Showroom Bay',
    // Bold low 3/4 hero stance placing the full coupe clearly across center-right
    pos: [-2.65, 1.38, 4.75],
    lookAt: [-0.62, 0.68, 0.2],
    autoShield: 0.0,
  },
  {
    id: 'ppf',
    scrollAt: 0.16,
    label: '02 ARMOR PPF',
    shortTitle: 'Front Impact Shield',
    // Low aggressive close-up onto front splitter, LED DRL blades & bonnet PPF shield
    pos: [1.85, 1.05, 4.35],
    lookAt: [0.2, 0.62, 1.35],
    autoShield: 0.72,
  },
  {
    id: 'ceramic',
    scrollAt: 0.34,
    label: '03 9H CERAMIC',
    shortTitle: 'Mirror Clearcoat Flank',
    // Sweeps tightly along glossy passenger flank catching overhead hex-light reflections
    pos: [4.35, 1.32, 0.85],
    lookAt: [0.0, 0.74, 0.1],
    autoShield: 0.35,
  },
  {
    id: 'cabin',
    scrollAt: 0.52,
    label: '04 CABIN',
    shortTitle: 'Interior Restoration',
    // Elevated bird's-eye angle peering cleanly through glasshouse onto seats & dashboard
    pos: [1.65, 2.95, 1.45],
    lookAt: [0.0, 0.78, 0.05],
    autoShield: 0.0,
  },
  {
    id: 'wheels',
    scrollAt: 0.7,
    label: '05 BAY FLOW',
    shortTitle: 'Alloy & Caliper Detail',
    // Razor-low motorsport wheel shot framing multi-spoke alloy & crimson brake caliper
    pos: [-3.25, 0.76, 1.95],
    lookAt: [-0.5, 0.46, 0.95],
    autoShield: 0.0,
  },
  {
    id: 'rear',
    scrollAt: 0.88,
    label: '06 HANDOVER',
    shortTitle: 'Rear Deck & Taillight',
    // Dramatic rear 3/4 showcasing full-width glowing crimson taillight blade & diffuser
    pos: [-3.4, 1.35, -4.6],
    lookAt: [0.1, 0.72, -0.35],
    autoShield: 0.18,
  },
  {
    id: 'visit',
    scrollAt: 1.0,
    label: '07 SRIRAMPURA',
    shortTitle: 'Studio Showcase',
    // Elevated wide exit stance
    pos: [3.65, 2.2, -4.45],
    lookAt: [0.0, 0.68, 0.0],
    autoShield: 0.0,
  },
];

// Smooth cubic Hermite easing between scroll keyframes
function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Evaluates the interpolated target camera position, lookAt point, and natural
 * protection-shield lift for a normalized scroll progress `p` in [0, 1].
 * Writes directly into caller-provided Vector3s to avoid per-frame allocations.
 */
export function sampleCameraChoreography(
  p: number,
  outPos: THREE.Vector3,
  outLookAt: THREE.Vector3
): { autoShield: number; chapterId: string } {
  const clamped = Math.max(0, Math.min(1, p));

  let a = CAMERA_CHAPTERS[0];
  let b = CAMERA_CHAPTERS[CAMERA_CHAPTERS.length - 1];

  for (let i = 0; i < CAMERA_CHAPTERS.length - 1; i++) {
    const curr = CAMERA_CHAPTERS[i];
    const next = CAMERA_CHAPTERS[i + 1];
    if (clamped >= curr.scrollAt && clamped <= next.scrollAt) {
      a = curr;
      b = next;
      break;
    }
  }

  const span = Math.max(0.0001, b.scrollAt - a.scrollAt);
  const localT = smoothstep((clamped - a.scrollAt) / span);

  outPos.set(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], localT),
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], localT),
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], localT)
  );

  outLookAt.set(
    THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], localT),
    THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], localT),
    THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], localT)
  );

  const autoShield = THREE.MathUtils.lerp(a.autoShield, b.autoShield, localT);
  const chapterId = localT < 0.5 ? a.id : b.id;

  return { autoShield, chapterId };
}
