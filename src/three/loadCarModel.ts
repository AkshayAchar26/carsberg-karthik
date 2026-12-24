import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { CAR_PAINTS, type CarPaintKey } from '@/src/context/CockpitContext';
import {
  createAutomotiveTextureSet,
  type ProceduralTextureSet,
} from '@/src/three/proceduralTextures';
import { buildMascotEyes, type MascotEyesRig } from '@/src/three/buildMascotEyes';

/** Dedicated Three.js layer for selective bloom (ONLY headlight DRLs & taillight LEDs). */
export const LIGHTS_BLOOM_LAYER = 1;

export interface LoadedCarRig {
  root: THREE.Group;
  bodyPaintMat: THREE.MeshPhysicalMaterial;
  shieldGroup: THREE.Group;
  shieldMat: THREE.MeshPhysicalMaterial;
  shieldWireMat: THREE.LineBasicMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  wheelRollGroups: THREE.Object3D[];
  frontWheelPivots: THREE.Object3D[];
  steeringWheelMesh: THREE.Object3D | null;
  mascotEyes: MascotEyesRig;
  applyPaint: (key: CarPaintKey) => void;
  setHeadlights: (on: boolean, immediate?: boolean) => void;
  triggerHeadlightStartup: () => void;
  update: (dt: number, pointerX: number, pointerY: number) => void;
  setAmbientColor: (hex: string) => void;
  dispose: () => void;
}

export interface LoadCarOptions {
  modelUrl?: string;
  isMobileOrLowEnd: boolean;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
  onProgress?: (percent: number) => void;
}

/**
 * Builds an extruded carbon/gloss-black GT rear wing (two angled uprights +
 * wide airfoil blade + sculpted endplates) if the loaded GLB has no wing/spoiler.
 */
function buildFallbackGtWing(
  carBox: THREE.Box3,
  wingMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'carsberg_gt_rear_wing';

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  carBox.getSize(size);
  carBox.getCenter(center);

  const span = Math.min(1.62, size.x * 0.84);
  const deckY = carBox.min.y + size.y * 0.675;
  const wingZ = carBox.min.z + 0.16;

  // Airfoil blade cross-section
  const airfoil = new THREE.Shape();
  airfoil.moveTo(0.125, 0.014);
  airfoil.quadraticCurveTo(0.05, 0.032, -0.06, 0.018);
  airfoil.lineTo(-0.15, 0.028);
  airfoil.lineTo(-0.15, 0.010);
  airfoil.quadraticCurveTo(-0.04, -0.016, 0.07, -0.014);
  airfoil.quadraticCurveTo(0.138, -0.006, 0.125, 0.014);

  const bladeGeo = trackGeo(
    new THREE.ExtrudeGeometry(airfoil, {
      depth: span,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 12,
    })
  );
  bladeGeo.rotateY(-Math.PI / 2);
  bladeGeo.translate(span * 0.5, 0, 0);

  const blade = new THREE.Mesh(bladeGeo, wingMat);
  blade.position.set(center.x, deckY + 0.22, wingZ);
  blade.rotation.x = 0.09;
  blade.castShadow = true;
  grp.add(blade);

  // Two angled extruded upright struts
  const uprightShape = new THREE.Shape();
  uprightShape.moveTo(0.09, 0.0);
  uprightShape.lineTo(0.02, 0.0);
  uprightShape.lineTo(-0.07, 0.23);
  uprightShape.lineTo(0.01, 0.23);
  uprightShape.closePath();
  const uprightGeo = trackGeo(
    new THREE.ExtrudeGeometry(uprightShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
  );
  uprightGeo.rotateY(Math.PI / 2);
  uprightGeo.translate(-0.014, 0, 0);

  // Sculpted endplates
  const epShape = new THREE.Shape();
  epShape.moveTo(-0.18, -0.08);
  epShape.lineTo(0.16, -0.05);
  epShape.lineTo(0.14, 0.06);
  epShape.lineTo(-0.16, 0.08);
  epShape.closePath();
  const epGeo = trackGeo(
    new THREE.ExtrudeGeometry(epShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
  );
  epGeo.rotateY(-Math.PI / 2);

  for (const side of [-1, 1] as const) {
    const upright = new THREE.Mesh(uprightGeo, wingMat);
    upright.position.set(center.x + side * (span * 0.29), deckY - 0.01, wingZ + 0.05);
    upright.castShadow = true;
    grp.add(upright);

    const ep = new THREE.Mesh(epGeo, wingMat);
    ep.position.set(center.x + side * (span * 0.5 + 0.012), deckY + 0.21, wingZ);
    ep.rotation.z = side * -0.07;
    grp.add(ep);
  }

  return grp;
}

/**
 * Extracts strictly the front windshield triangles from the loaded wide centered
 * exterior glass mesh (e.g., EXT_GLASS spanning front & rear glass) in world space,
 * offsets them ~3mm inward along the outward normal (behind outer glass reflections,
 * in front of interior mirrors/ADAS pods), and generates clean symmetrical UVs.
 */
function extractConformalWindshieldGeometry(
  glassMeshes: THREE.Mesh[],
  carBox: THREE.Box3
): THREE.BufferGeometry | null {
  const carSize = new THREE.Vector3();
  const carCenter = new THREE.Vector3();
  carBox.getSize(carSize);
  carBox.getCenter(carCenter);

  // Pick wide centered exterior glass mesh (excludes left/right side windows)
  const tmpBox = new THREE.Box3();
  const tmpSize = new THREE.Vector3();
  let candidate: THREE.Mesh | null = null;
  let bestScore = 0;

  for (const m of glassMeshes) {
    tmpBox.setFromObject(m);
    tmpBox.getSize(tmpSize);
    const straddlesCenter = tmpBox.min.x < -carSize.x * 0.25 && tmpBox.max.x > carSize.x * 0.25;
    if (!straddlesCenter || tmpSize.x < carSize.x * 0.55) continue;
    const matName = (Array.isArray(m.material) ? m.material[0]?.name : m.material?.name) || '';
    const isExt = /ext_/i.test(matName) ? 1.5 : 1.0;
    const score = tmpSize.x * isExt;
    if (score > bestScore) {
      bestScore = score;
      candidate = m;
    }
  }

  if (!candidate) return null;

  candidate.updateMatrixWorld(true);
  const srcGeo = candidate.geometry;
  const posAttr = srcGeo.attributes.position as THREE.BufferAttribute | undefined;
  if (!posAttr) return null;

  const indexAttr = srcGeo.index;
  const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3;
  const wm = candidate.matrixWorld;

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const n = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  const frontHint = new THREE.Vector3(0, 0.55, 1.0).normalize();

  const rawVerts: number[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const minAllowedZ = carCenter.z + carSize.z * 0.02;
  const maxAllowedZ = carCenter.z + carSize.z * 0.36;
  const minAllowedY = carBox.min.y + carSize.y * 0.54;

  // First pass: gather candidate front-facing sloped glass triangles
  interface Tri {
    ax: number; ay: number; az: number;
    bx: number; by: number; bz: number;
    cx: number; cy: number; cz: number;
    nx: number; ny: number; nz: number;
    centroidZ: number;
  }
  const tris: Tri[] = [];

  for (let t = 0; t < triCount; t++) {
    const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3;
    const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2;

    a.fromBufferAttribute(posAttr, i0).applyMatrix4(wm);
    b.fromBufferAttribute(posAttr, i1).applyMatrix4(wm);
    c.fromBufferAttribute(posAttr, i2).applyMatrix4(wm);

    centroid.copy(a).add(b).add(c).multiplyScalar(1 / 3);
    if (centroid.z < minAllowedZ || centroid.z > maxAllowedZ || centroid.y < minAllowedY) {
      continue;
    }

    ab.subVectors(b, a);
    ac.subVectors(c, a);
    n.crossVectors(ab, ac);
    if (n.lengthSq() < 1e-10) continue;
    n.normalize();

    // Ensure normal points outward toward front-up (+Z, +Y) and swap winding if inverted
    let swapped = false;
    if (n.dot(frontHint) < 0) {
      n.negate();
      swapped = true;
    }

    // Keep strictly forward-sloping windshield triangles (excludes flat roof & side glass)
    if (n.z < 0.28 || n.y < 0.20 || Math.abs(n.x) > 0.55) {
      continue;
    }

    const pB = swapped ? c : b;
    const pC = swapped ? b : c;

    tris.push({
      ax: a.x, ay: a.y, az: a.z,
      bx: pB.x, by: pB.y, bz: pB.z,
      cx: pC.x, cy: pC.y, cz: pC.z,
      nx: n.x, ny: n.y, nz: n.z,
      centroidZ: centroid.z,
    });
    if (centroid.z > maxZ) maxZ = centroid.z;
  }

  if (tris.length < 16) return null;

  // Offset 3.2mm inward along outward normal so eyes sit flush behind outer glass
  // reflections and cleanly in front of interior rearview mirror / ADAS pods
  const INSET = 0.0032;
  const maxWidth = carSize.x * 0.44;

  for (const tr of tris) {
    // Reject any stray side-glass or cowl outliers far outside the windshield span
    if (
      Math.abs(tr.ax) > maxWidth ||
      Math.abs(tr.bx) > maxWidth ||
      Math.abs(tr.cx) > maxWidth
    ) {
      continue;
    }
    const pts = [
      [tr.ax - tr.nx * INSET, tr.ay - tr.ny * INSET, tr.az - tr.nz * INSET],
      [tr.bx - tr.nx * INSET, tr.by - tr.ny * INSET, tr.bz - tr.nz * INSET],
      [tr.cx - tr.nx * INSET, tr.cy - tr.ny * INSET, tr.cz - tr.nz * INSET],
    ];
    for (const [px, py, pz] of pts) {
      rawVerts.push(px, py, pz);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }

  if (rawVerts.length < 48 || !Number.isFinite(minX)) return null;

  // Symmetrical horizontal UV span so eyes always center strictly at x = 0
  const halfW = Math.max(Math.abs(minX), Math.abs(maxX), 0.1);
  const spanY = Math.max(maxY - minY, 0.1);
  const vertCount = rawVerts.length / 3;
  const uvs = new Float32Array(vertCount * 2);

  for (let i = 0; i < vertCount; i++) {
    const x = rawVerts[i * 3];
    const y = rawVerts[i * 3 + 1];
    // From front (+Z looking toward -Z), -X is viewer's LEFT (u = 0), +X is viewer's RIGHT (u = 1)
    uvs[i * 2] = 0.5 + x / (halfW * 2);
    uvs[i * 2 + 1] = (y - minY) / spanY;
  }

  const outGeo = new THREE.BufferGeometry();
  outGeo.setAttribute('position', new THREE.Float32BufferAttribute(rawVerts, 3));
  outGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  outGeo.computeVertexNormals();
  return outGeo;
}

/**
 * Generates a crisp high-resolution glazed enamel BMW roundel CanvasTexture
 * (chrome outer rim, gloss black lettering ring with upright "BMW", silver
 * dividers, classic blue & white quadrants, and subtle domed glass sheen).
 */
function createBmwRoundelTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  // Outer polished chrome bezel lip
  const outerR = size * 0.49;
  const rimGrad = ctx.createLinearGradient(0, 0, size, size);
  rimGrad.addColorStop(0, '#eef3f8');
  rimGrad.addColorStop(0.45, '#9eaab8');
  rimGrad.addColorStop(0.75, '#dce4ee');
  rimGrad.addColorStop(1, '#5d6875');
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(c, c, outerR, 0, Math.PI * 2);
  ctx.fill();

  // Deep gloss-black outer ring
  const blackR = size * 0.465;
  ctx.fillStyle = '#080b10';
  ctx.beginPath();
  ctx.arc(c, c, blackR, 0, Math.PI * 2);
  ctx.fill();

  // Thin silver inner ring framing the propeller quadrants
  const innerRimR = size * 0.305;
  ctx.fillStyle = '#dce4ee';
  ctx.beginPath();
  ctx.arc(c, c, innerRimR, 0, Math.PI * 2);
  ctx.fill();

  // Inner blue & white propeller quadrants
  const quadR = size * 0.285;
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, quadR, 0, Math.PI * 2);
  ctx.clip();

  // Pearl white base (top-right & bottom-left)
  const whiteGrad = ctx.createRadialGradient(c - 18, c - 26, 8, c, c, quadR);
  whiteGrad.addColorStop(0, '#ffffff');
  whiteGrad.addColorStop(1, '#cfd9e3');
  ctx.fillStyle = whiteGrad;
  ctx.fillRect(c - quadR, c - quadR, quadR * 2, quadR * 2);

  // Classic rich BMW blue quadrants (top-left & bottom-right)
  const blueGrad = ctx.createLinearGradient(c - quadR, c - quadR, c + quadR, c + quadR);
  blueGrad.addColorStop(0, '#1e95e6');
  blueGrad.addColorStop(0.5, '#0066b1');
  blueGrad.addColorStop(1, '#004780');
  ctx.fillStyle = blueGrad;
  ctx.fillRect(c - quadR, c - quadR, quadR, quadR);
  ctx.fillRect(c, c, quadR, quadR);

  // Crisp metallic silver cross dividers
  ctx.strokeStyle = '#dce4ee';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(c - quadR, c);
  ctx.lineTo(c + quadR, c);
  ctx.moveTo(c, c - quadR);
  ctx.lineTo(c, c + quadR);
  ctx.stroke();
  ctx.restore();

  // Bold white upright "B M W" lettering curved evenly across the upper black ring
  const textR = size * 0.382;
  ctx.save();
  ctx.fillStyle = '#f2f6fb';
  ctx.font = '700 66px "Inter", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const letters: { ch: string; angle: number }[] = [
    { ch: 'B', angle: -0.68 },
    { ch: 'M', angle: 0.0 },
    { ch: 'W', angle: 0.68 },
  ];
  for (const { ch, angle } of letters) {
    ctx.save();
    ctx.translate(c + Math.sin(angle) * textR, c - Math.cos(angle) * textR);
    ctx.rotate(angle);
    ctx.fillText(ch, 0, 2);
    ctx.restore();
  }
  ctx.restore();

  // Subtle curved enamel top glass specular sheen
  const sheenGrad = ctx.createLinearGradient(c, c - blackR, c, c + blackR * 0.35);
  sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
  sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.beginPath();
  ctx.arc(c, c, blackR, Math.PI, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Automatically detects the circular front nose & rear trunk roundel bezels in
 * the loaded GLB and mounts crisp glazed BMW emblem discs flush inside each ring.
 */
function attachRoundelBadges(
  model: THREE.Group,
  root: THREE.Group,
  carBox: THREE.Box3,
  roundelMat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
): void {
  const carSize = new THREE.Vector3();
  const carCenter = new THREE.Vector3();
  carBox.getSize(carSize);
  carBox.getCenter(carCenter);

  interface Candidate {
    mesh: THREE.Mesh;
    box: THREE.Box3;
    center: THREE.Vector3;
    radius: number;
    circularityErr: number;
  }

  let bestFront: Candidate | null = null;
  let bestRear: Candidate | null = null;

  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const box = new THREE.Box3().setFromObject(mesh);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Must be centered laterally and sitting at either the front nose or rear trunk
    if (Math.abs(center.x) > 0.04) return;
    if (Math.abs(center.z - carCenter.z) < carSize.z * 0.44) return;

    const width = size.x;
    const tiltSpan = Math.hypot(size.y, size.z);
    if (width < 0.045 || width > 0.115 || tiltSpan < 0.045 || tiltSpan > 0.115) return;

    const circularityErr = Math.abs(width - tiltSpan);
    if (circularityErr > 0.015) return;

    const cand: Candidate = {
      mesh,
      box,
      center,
      radius: Math.min(width, tiltSpan) * 0.5,
      circularityErr,
    };

    if (center.z > carCenter.z) {
      if (!bestFront || circularityErr < bestFront.circularityErr) bestFront = cand;
    } else {
      if (!bestRear || circularityErr < bestRear.circularityErr) bestRear = cand;
    }
  });

  const placeBadge = (cand: Candidate | null, isFront: boolean, name: string) => {
    if (!cand) return;
    cand.mesh.updateMatrixWorld(true);

    // Compute exact tilted surface normal via the mesh's world-space vertex span
    const pos = cand.mesh.geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!pos) return;

    const wm = cand.mesh.matrixWorld;
    const v = new THREE.Vector3();
    const size = new THREE.Vector3();
    cand.box.getSize(size);

    // Estimate tilt angle in the YZ plane directly from the mesh bounding profile
    // (front nose tilts back & up; rear trunk faces backward & slightly up)
    let minD = Infinity;
    let maxD = -Infinity;
    const normal = new THREE.Vector3();
    let bestThin = Infinity;

    // Sample candidate YZ normal angles to find the thinnest axis (exact badge plane normal)
    for (let deg = -65; deg <= 65; deg += 2) {
      const rad = THREE.MathUtils.degToRad(deg);
      const nz = isFront ? Math.cos(rad) : -Math.cos(rad);
      const ny = Math.sin(rad);
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(wm);
        const d = (v.y - cand.center.y) * ny + (v.z - cand.center.z) * nz;
        if (d < lo) lo = d;
        if (d > hi) hi = d;
      }
      const thickness = hi - lo;
      if (thickness < bestThin) {
        bestThin = thickness;
        normal.set(0, ny, nz).normalize();
        minD = lo;
        maxD = hi;
      }
    }

    if (!Number.isFinite(maxD) || bestThin > 0.04) {
      // Safe fallback normal pointing outward along Z and slightly upward
      normal.set(0, isFront ? 0.65 : 0.18, isFront ? 0.76 : -0.98).normalize();
      minD = 0;
      maxD = 0;
    }

    // Place disc flush right inside the outer chrome rim face (slightly proud of any black backing)
    const offset = isFront ? (minD + maxD) * 0.5 + 0.0022 : maxD + 0.0022;
    const discGeo = trackGeo(new THREE.CircleGeometry(cand.radius * 0.91, 48));
    const disc = new THREE.Mesh(discGeo, roundelMat);
    disc.name = name;
    disc.position.copy(cand.center).addScaledVector(normal, offset);
    disc.up.set(0, 1, 0);
    disc.lookAt(disc.position.clone().add(normal));
    disc.castShadow = false;
    disc.receiveShadow = false;
    root.add(disc);
  };

  placeBadge(bestFront, true, 'carsberg_front_roundel');
  placeBadge(bestRear, false, 'carsberg_rear_roundel');
}

/**
 * Loads /models/car.glb via GLTFLoader + DRACOLoader, logs every mesh & material name,
 * centers/scales with Box3 onto floor y = 0, assigns CARSBERG PBR materials by name,
 * hides manufacturer logos/badges, attaches front & rear CARSBERG plates, adds the
 * extruded GT rear wing if absent, attaches animated mascot eyes inside the windshield,
 * and builds the translucent Explode 3D PPF Shield shell.
 */
export async function loadCarModel(options: LoadCarOptions): Promise<LoadedCarRig> {
  const {
    modelUrl = '/models/car.glb',
    isMobileOrLowEnd,
    isSoftwareGl,
    maxAnisotropy,
    onProgress,
  } = options;

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(
    'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'
  );
  dracoLoader.preload();

  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    gltfLoader.load(
      modelUrl,
      (loaded) => resolve(loaded),
      (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          const pct = Math.min(100, Math.round((evt.loaded / evt.total) * 100));
          onProgress?.(pct);
        }
      },
      (err) => reject(err)
    );
  });

  dracoLoader.dispose();
  onProgress?.(100);

  const root = new THREE.Group();
  root.name = 'carsberg_glb_root';

  const model = gltf.scene;
  const disposables: { dispose: () => void }[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const textures: ProceduralTextureSet = createAutomotiveTextureSet(maxAnisotropy);
  disposables.push(textures);

  // --- Auto-orient, scale & center via Box3 so car sits flush on y = 0 (~4.62m long) ---
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawSize = new THREE.Vector3();
  rawBox.getSize(rawSize);

  // Align car lengthwise along +Z if authored along X axis
  if (rawSize.x > rawSize.z * 1.15) {
    model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);
    rawBox.setFromObject(model);
    rawBox.getSize(rawSize);
  }

  const targetLength = 4.62;
  const maxHoriz = Math.max(rawSize.x, rawSize.z, 0.001);
  const scaleFactor = targetLength / maxHoriz;
  model.scale.setScalar(scaleFactor);
  model.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  // Center X & Z at origin, rest lowest tire point cleanly at y = 0
  model.position.set(
    -scaledCenter.x,
    -scaledBox.min.y,
    -scaledCenter.z
  );
  model.updateMatrixWorld(true);
  root.add(model);

  const carBox = new THREE.Box3().setFromObject(model);
  const carSize = new THREE.Vector3();
  carBox.getSize(carSize);

  // --- Shared CARSBERG Physically-Based Materials ---
  const initialPaint = CAR_PAINTS.turquoise;
  const bodyPaintMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#12b5a8'),
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      normalMap: textures.paintFlakeNormal,
      normalScale: new THREE.Vector2(0.028, 0.028),
      reflectivity: 1.0,
      ior: 1.52,
      envMapIntensity: 1.15,
    })
  );

  const carbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      map: textures.carbonAlbedo,
      normalMap: textures.carbonNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      metalness: 0.3,
      roughness: 0.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.05,
    })
  );

  const grilleBlackMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x06080b,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.38,
      roughness: 0.12,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.0,
    })
  );

  const tireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x121418,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      bumpMap: textures.tireTreadBump,
      bumpScale: 0.012,
      metalness: 0.04,
      roughness: 0.9,
      envMapIntensity: 0.35,
    })
  );

  const rimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x15181e,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.8,
      roughness: 0.4,
      envMapIntensity: 0.95,
    })
  );

  const caliperMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ff5a1f'),
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.0,
    })
  );

  const rotorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbac2cf,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      map: textures.rotorAlbedo,
      roughnessMap: textures.rotorRoughness,
      metalness: 0.9,
      roughness: 0.32,
      envMapIntensity: 0.95,
    })
  );

  const chromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6edf5,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 1.0,
      roughness: 0.08,
      envMapIntensity: 1.35,
    })
  );

  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d1924,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.08,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      ior: 1.5,
      transmission: 0.0,
      transparent: true,
      opacity: isMobileOrLowEnd || isSoftwareGl ? 0.28 : 0.24,
      depthWrite: false,
      envMapIntensity: 0.85,
    })
  );

  const interiorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x15181e,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.06,
      roughness: 0.78,
      envMapIntensity: 0.4,
    })
  );

  const headlightOffColor = new THREE.Color('#33414e');
  const headlightOnColor = new THREE.Color('#eaf6ff');
  const headlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: headlightOffColor.clone(),
      emissive: new THREE.Color('#cceeff'),
      emissiveIntensity: 0.0,
      roughness: 0.16,
      metalness: 0.15,
      envMapIntensity: 0.25,
      toneMapped: false,
    })
  );

  const taillightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff2222,
      emissive: new THREE.Color('#ff1a1a'),
      emissiveIntensity: 1.9,
      roughness: 0.1,
      metalness: 0.0,
      toneMapped: false,
    })
  );

  const plateMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.licensePlateAlbedo,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.25,
      roughness: 0.35,
    })
  );

  // --- Traverse GLB, console.log every mesh/material name & assign PBR materials ---
  let hasWingMesh = false;
  let hasPlateMesh = false;
  let windshieldMesh: THREE.Mesh | null = null;
  let steeringWheelMesh: THREE.Object3D | null = null;
  const wheelRollGroups: THREE.Object3D[] = [];
  const frontWheelPivots: THREE.Object3D[] = [];
  const shieldSourceGeos: THREE.Mesh[] = [];
  const headlightSpots: THREE.SpotLight[] = [];
  const headlightMeshes: THREE.Mesh[] = [];
  const rawGlassCandidates: THREE.Mesh[] = [];

  console.groupCollapsed('[CARSBERG 3D] Loaded /models/car.glb part map');
  model.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    const meshName = mesh.name || '(unnamed_mesh)';
    const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const matName = origMat?.name || '(unnamed_mat)';
    const key = `${meshName} ${matName}`.toLowerCase();

    console.log(`[CARSBERG 3D] Mesh: "${meshName}" | Material: "${matName}"`);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Track potential steering wheel / wheels for subtle interactive motion
    if (/steering|steer_wheel/.test(key) && !steeringWheelMesh) {
      steeringWheelMesh = mesh;
    }

    // Track windshield bounding box for mascot eyes placement
    if (/windshield|windscreen|front_glass|glass_front/.test(key)) {
      windshieldMesh = mesh;
    }

    if (/wing|spoiler/.test(key)) {
      hasWingMesh = true;
      mesh.material = carbonMat;
      return;
    }

    if (/plate|license|numberplate/.test(key)) {
      hasPlateMesh = true;
      mesh.material = plateMat;
      return;
    }

    // Check glass / lens covers BEFORE headlight/taillight emissives so DRL/HL/TL glass never glows solid
    if (/glass|window|windshield|windscreen|sunroof|hl_glass|tl_glass|drl_glass/.test(key)) {
      // Track wide body glass candidates BEFORE overriding material name so ext_ vs int_ is preserved
      if (!/hl_glass|tl_glass|drl_glass|imperfect/.test(key) && /ext_glass|windshield|windscreen|front_glass/.test(key)) {
        rawGlassCandidates.push(mesh);
      }
      mesh.material = glassMat;
      mesh.castShadow = false;
      mesh.renderOrder = 4; // Render glass reflections cleanly on top of mascot eyes!
      mesh.userData.skipBloomOcclude = true;
      return;
    }

    // Keep dark inner headlight housings & blue accent metal non-emissive
    if (/hl_plastic|hl_housing|headlight_housing/.test(key)) {
      mesh.material = grilleBlackMat;
      return;
    }

    if (/hl_blue_metal/.test(key)) {
      mesh.material = trackMat(
        new THREE.MeshStandardMaterial({
          color: new THREE.Color('#1668b2'),
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0,
          metalness: 0.85,
          roughness: 0.22,
          envMapIntensity: 0.9,
        })
      );
      return;
    }

    if (/taillight|tail_light|rear_light|rearlight|brake_light|brakelight|stop_lamp|tl_emissive/.test(key)) {
      mesh.material = taillightMat;
      mesh.layers.enable(LIGHTS_BLOOM_LAYER);
      return;
    }

    if (/headlight|headlamp|drl|daylight|front_light|lightfr|lamp|light/.test(key)) {
      mesh.material = headlightMat;
      headlightMeshes.push(mesh);
      // Start disabled so OFF headlights never trigger selective bloom
      mesh.layers.disable(LIGHTS_BLOOM_LAYER);
      return;
    }

    if (/roof|splitter|lip|skirt|diffuser|mirror_cap|mirrorcap|carbon/.test(key)) {
      mesh.material = carbonMat;
      return;
    }

    if (/grille|grill|kidney|slat/.test(key)) {
      mesh.material = grilleBlackMat;
      return;
    }

    if (/caliper|brembo/.test(key)) {
      mesh.material = caliperMat;
      return;
    }

    if (/brake|rotor|disc/.test(key)) {
      mesh.material = rotorMat;
      return;
    }

    if (/tire|tyre|rubber/.test(key)) {
      mesh.material = tireMat;
      return;
    }

    if (/rim|wheel|alloy|spoke/.test(key)) {
      mesh.material = rimMat;
      if (mesh.parent && !wheelRollGroups.includes(mesh.parent)) {
        wheelRollGroups.push(mesh.parent);
      }
      return;
    }

    if (/exhaust|chrome|muffler|tip|pipe/.test(key)) {
      mesh.material = chromeMat;
      return;
    }

    if (/interior|seat|dash|leather|cabin|carpet|console/.test(key)) {
      mesh.material = interiorMat;
      return;
    }

    if (/body|paint|chassis|hood|bonnet|door|fender|bumper|trunk|quarter/.test(key)) {
      mesh.material = bodyPaintMat;
      shieldSourceGeos.push(mesh);
      return;
    }
  });
  console.groupEnd();

  // --- Fallback Extruded Carbon GT Rear Wing if GLB has none ---
  if (!hasWingMesh) {
    const fallbackWing = buildFallbackGtWing(carBox, carbonMat, trackGeo);
    root.add(fallbackWing);
  }

  // --- Attach Front & Rear CARSBERG License Plates if absent ---
  if (!hasPlateMesh) {
    const plateGeo = trackGeo(new THREE.PlaneGeometry(0.46, 0.115));
    const backGeo = trackGeo(new THREE.BoxGeometry(0.475, 0.128, 0.016));
    const plateBackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x07090c, roughness: 0.5 }));

    const frontPlate = new THREE.Group();
    frontPlate.position.set(0, carBox.min.y + 0.42, carBox.max.z + 0.012);
    frontPlate.add(new THREE.Mesh(backGeo, plateBackMat));
    const fpFace = new THREE.Mesh(plateGeo, plateMat);
    fpFace.position.z = 0.009;
    frontPlate.add(fpFace);
    root.add(frontPlate);

    const rearPlate = new THREE.Group();
    rearPlate.position.set(0, carBox.min.y + 0.66, carBox.min.z - 0.012);
    rearPlate.rotation.y = Math.PI;
    rearPlate.add(new THREE.Mesh(backGeo, plateBackMat));
    const rpFace = new THREE.Mesh(plateGeo, plateMat);
    rpFace.position.z = 0.009;
    rearPlate.add(rpFace);
    root.add(rearPlate);
  }

  // --- Subtle Cool-White Headlight Floor SpotLights (kept off body!) ---
  for (const side of [-1, 1] as const) {
    const spot = new THREE.SpotLight(0xeef6ff, 0, 6.2, 0.32, 0.65, 2);
    spot.position.set(side * 0.64, carBox.min.y + 0.60, carBox.max.z + 0.08);
    const target = new THREE.Object3D();
    target.position.set(side * 0.80, 0.0, carBox.max.z + 3.2);
    root.add(target);
    spot.target = target;
    spot.castShadow = false;
    root.add(spot);
    headlightSpots.push(spot);
  }

  // --- Restore Front & Rear Glazed BMW Roundel Emblems Inside Chrome Bezels ---
  const roundelTex = createBmwRoundelTexture(maxAnisotropy);
  disposables.push(roundelTex);
  const roundelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: roundelTex,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.22,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  attachRoundelBadges(model, root, carBox, roundelMat, trackGeo);

  // --- Animated Brand Mascot Eyes Conforming Exactly to Front Windshield ---
  const conformalWindshieldGeo = extractConformalWindshieldGeometry(rawGlassCandidates, carBox);
  const windshieldBox = new THREE.Box3();
  if (conformalWindshieldGeo) {
    conformalWindshieldGeo.computeBoundingBox();
    if (conformalWindshieldGeo.boundingBox) {
      windshieldBox.copy(conformalWindshieldGeo.boundingBox);
    }
  } else if (windshieldMesh) {
    windshieldBox.setFromObject(windshieldMesh);
  } else {
    windshieldBox.set(
      new THREE.Vector3(-carSize.x * 0.34, carBox.min.y + carSize.y * 0.66, carBox.min.z + carSize.z * 0.50),
      new THREE.Vector3(carSize.x * 0.34, carBox.min.y + carSize.y * 0.94, carBox.min.z + carSize.z * 0.69)
    );
  }
  const mascotEyes = buildMascotEyes(windshieldBox, maxAnisotropy, conformalWindshieldGeo);
  root.add(mascotEyes.group);
  disposables.push(mascotEyes);

  // --- Conformal Explode 3D PPF / Ceramic Protection Shield Shell ---
  const shieldGroup = new THREE.Group();
  shieldGroup.name = 'carsberg_protection_shield';
  root.add(shieldGroup);

  const shieldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x12b5a8,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      metalness: 0.3,
      roughness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const shieldWireMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x8cb7ae,
      transparent: true,
      opacity: 0.0,
    })
  );

  if (shieldSourceGeos.length > 0 && shieldSourceGeos.length <= 16) {
    model.updateMatrixWorld(true);
    for (const src of shieldSourceGeos) {
      const m = new THREE.Mesh(src.geometry, shieldMat);
      src.matrixWorld.decompose(m.position, m.quaternion, m.scale);
      m.scale.multiplyScalar(1.018);
      m.userData.skipBloomOcclude = true;
      shieldGroup.add(m);

      const eGeo = trackGeo(new THREE.EdgesGeometry(src.geometry, 24));
      const wire = new THREE.LineSegments(eGeo, shieldWireMat);
      wire.position.copy(m.position);
      wire.quaternion.copy(m.quaternion);
      wire.scale.copy(m.scale).multiplyScalar(1.004);
      wire.userData.skipBloomOcclude = true;
      shieldGroup.add(wire);
    }
  } else {
    // Lightweight sculpted shield shell fallback matching car bounding box
    const shellGeo = trackGeo(
      new THREE.CapsuleGeometry(carSize.x * 0.48, carSize.z * 0.56, 8, 24)
    );
    shellGeo.rotateX(Math.PI / 2);
    shellGeo.scale(1.0, (carSize.y / carSize.x) * 0.72, 1.0);
    const shell = new THREE.Mesh(shellGeo, shieldMat);
    shell.position.set(0, carSize.y * 0.5, 0);
    shell.userData.skipBloomOcclude = true;
    shieldGroup.add(shell);

    const edgesGeo = trackGeo(new THREE.EdgesGeometry(shellGeo, 18));
    const wire = new THREE.LineSegments(edgesGeo, shieldWireMat);
    wire.position.copy(shell.position);
    wire.userData.skipBloomOcclude = true;
    shieldGroup.add(wire);
  }

  // --- Controls & Animation State ---
  const DRL_OFF = 0.0;
  const DRL_ON = 2.4;
  const SPOT_ON = 11.0;

  let targetLightsOn = false;
  let curDrl = DRL_OFF;
  let curBeam = 0.0;
  let startupElapsed = -1;
  let lastBloomEnabled = false;

  const syncHeadlightVisuals = (drlValue: number, beamValue: number) => {
    const t = THREE.MathUtils.clamp(drlValue / DRL_ON, 0, 1);
    headlightMat.emissiveIntensity = drlValue;
    headlightMat.color.lerpColors(headlightOffColor, headlightOnColor, t);

    const shouldBloom = drlValue > 0.08;
    if (shouldBloom !== lastBloomEnabled) {
      lastBloomEnabled = shouldBloom;
      for (const m of headlightMeshes) {
        if (shouldBloom) {
          m.layers.enable(LIGHTS_BLOOM_LAYER);
        } else {
          m.layers.disable(LIGHTS_BLOOM_LAYER);
        }
      }
    }

    for (const s of headlightSpots) {
      const p = beamValue * SPOT_ON;
      s.intensity = p;
      s.visible = p > 0.05;
    }
  };

  const applyPaint = (key: CarPaintKey) => {
    const cfg = CAR_PAINTS[key] ?? CAR_PAINTS.turquoise;
    bodyPaintMat.color.set(cfg.hex);
    bodyPaintMat.metalness = cfg.metalness;
    bodyPaintMat.roughness = cfg.roughness;
    bodyPaintMat.clearcoat = cfg.clearcoat;
    bodyPaintMat.clearcoatRoughness = cfg.clearcoatRoughness;
    const flakeScale = key === 'stealth' ? 0.01 : 0.028;
    bodyPaintMat.normalScale.set(flakeScale, flakeScale);
    bodyPaintMat.needsUpdate = true;
  };

  const setHeadlights = (on: boolean, immediate = false) => {
    targetLightsOn = on;
    if (immediate) {
      curDrl = on ? DRL_ON : DRL_OFF;
      curBeam = on ? 1.0 : 0.0;
      startupElapsed = -1;
      syncHeadlightVisuals(curDrl, curBeam);
    }
  };

  const triggerHeadlightStartup = () => {
    startupElapsed = 0;
  };

  const update = (dt: number, pointerX: number, pointerY: number) => {
    mascotEyes.update(dt, pointerX, pointerY);

    if (startupElapsed >= 0) {
      startupElapsed += dt;
      const pulse = Math.sin(Math.min(1, startupElapsed / 0.65) * Math.PI);
      curDrl = THREE.MathUtils.lerp(DRL_OFF, DRL_ON * 1.15, pulse);
      if (startupElapsed > 0.7) {
        startupElapsed = -1;
      }
    } else {
      curDrl = THREE.MathUtils.damp(curDrl, targetLightsOn ? DRL_ON : DRL_OFF, 7.2, dt);
      if (!targetLightsOn && curDrl < 0.01) {
        curDrl = 0;
      }
    }

    curBeam = THREE.MathUtils.damp(curBeam, targetLightsOn ? 1.0 : 0.0, 7.2, dt);
    if (!targetLightsOn && curBeam < 0.005) {
      curBeam = 0;
    }
    syncHeadlightVisuals(curDrl, curBeam);
  };

  const setAmbientColor = (hex: string) => {
    shieldMat.color.set(hex);
    shieldWireMat.color.set(hex);
  };

  const dispose = () => {
    model.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          m?.dispose();
        }
      }
    });
    for (const item of disposables) {
      item.dispose();
    }
  };

  // Apply default vivid metallic teal/turquoise
  applyPaint(initialPaint.key);

  return {
    root,
    bodyPaintMat,
    shieldGroup,
    shieldMat,
    shieldWireMat,
    headlightMat,
    taillightMat,
    wheelRollGroups,
    frontWheelPivots,
    steeringWheelMesh,
    mascotEyes,
    applyPaint,
    setHeadlights,
    triggerHeadlightStartup,
    update,
    setAmbientColor,
    dispose,
  };
}
