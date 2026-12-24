import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { createDetailingStudioEnvMap } from '@/src/three/proceduralTextures';
import { assetUrl } from '@/src/lib/assetUrl';

export interface StudioRig {
  group: THREE.Group;
  underGlowMat: THREE.MeshBasicMaterial;
  setAccentColor: (hex: string) => void;
  dispose: () => void;
}

/** Generates a dark epoxy tile micro-grain floor texture. */
function createStudioFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1319';
  ctx.fillRect(0, 0, size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.4;
    const a = 0.012 + rand() * 0.022;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i + 0.5, 0);
    ctx.lineTo(i + 0.5, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i + 0.5);
    ctx.lineTo(size, i + 0.5);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Multi-lobe blurred ambient occlusion contact shadow decal under the car. */
function createContactShadowTexture(planeW: number, planeH: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  const drawSoftEllipse = (
    worldX: number,
    worldZ: number,
    rxWorld: number,
    rzWorld: number,
    innerAlpha: number,
    midAlpha: number
  ) => {
    const cx = (0.5 + worldX / planeW) * size;
    const cy = (0.5 + worldZ / planeH) * size;
    const rx = (rxWorld / planeW) * size;
    const ry = (rzWorld / planeH) * size;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1.0);
    grad.addColorStop(0, `rgba(1, 3, 6, ${innerAlpha})`);
    grad.addColorStop(0.55, `rgba(1, 3, 6, ${midAlpha})`);
    grad.addColorStop(1, 'rgba(1, 3, 6, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawSoftEllipse(0, 0, 1.55, 2.85, 0.56, 0.28);
  drawSoftEllipse(0, 0, 1.08, 2.34, 0.85, 0.45);
  drawSoftEllipse(-0.92, 1.38, 0.28, 0.44, 0.88, 0.44);
  drawSoftEllipse(0.92, 1.38, 0.28, 0.44, 0.88, 0.44);
  drawSoftEllipse(-0.94, -1.36, 0.30, 0.46, 0.88, 0.44);
  drawSoftEllipse(0.94, -1.36, 0.30, 0.46, 0.88, 0.44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Loads /hdri/studio.hdr via RGBELoader as scene.environment ONLY (preserving the
 * dark studio background). Gracefully falls back to our procedural studio PMREM
 * softbox environment map if studio.hdr has not been placed yet.
 */
export function loadStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  onEnvReady?: (disposeFn: () => void) => void
): () => void {
  let activeDispose: (() => void) | null = null;
  let cancelled = false;

  // Immediate procedural studio environment so reflections are crisp from frame 1
  const fallbackEnv = createDetailingStudioEnvMap(renderer);
  scene.environment = fallbackEnv.texture;
  activeDispose = () => fallbackEnv.dispose();

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const rgbeLoader = new RGBELoader();
  rgbeLoader.load(
    assetUrl('/hdri/studio.hdr'),
    (hdrTex) => {
      if (cancelled) {
        hdrTex.dispose();
        pmrem.dispose();
        return;
      }
      const envRT = pmrem.fromEquirectangular(hdrTex);
      hdrTex.dispose();
      pmrem.dispose();

      // Swap smoothly to real HDRI studio reflections as scene.environment only
      scene.environment = envRT.texture;
      fallbackEnv.dispose();
      activeDispose = () => envRT.dispose();
      onEnvReady?.(activeDispose);
    },
    undefined,
    () => {
      // Quietly keep the procedural studio env fallback if studio.hdr isn't present yet
      pmrem.dispose();
      console.info(
        '[CARSBERG 3D] No /hdri/studio.hdr found — using built-in procedural studio reflections. Add a Poly Haven .hdr to public/hdri/studio.hdr for HDRI lighting.'
      );
    }
  );

  return () => {
    cancelled = true;
    activeDispose?.();
  };
}

/**
 * Builds the dark glossy CARSBERG detailing studio bay:
 * - Desktop GPU: real Reflector mirror floor softly tinted beneath dark epoxy overlay
 * - Mobile / Software WebGL: clean dark matte-gloss floor (no Reflector for 60fps)
 * - Large soft overhead RectAreaLight for long reflection streaks on hood & roof
 * - Vivid teal rim light from behind (#12b5a8) + balanced key/fill lighting
 * - Soft shadow map (2048 desktop / 1024 mobile) + blurred contact shadow decal
 */
export function buildDetailingStudio(
  scene: THREE.Scene,
  isSoftwareGl: boolean,
  isMobileOrLowEnd: boolean,
  maxAnisotropy = 4
): StudioRig {
  const group = new THREE.Group();
  group.name = 'carsberg_studio_bay';
  scene.add(group);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  // --- 1. Dark Glossy Reflective Floor (fading smoothly out with scene fog) ---
  const floorTex = track(createStudioFloorTexture(maxAnisotropy));

  if (!isMobileOrLowEnd && !isSoftwareGl) {
    const reflGeo = track(new THREE.PlaneGeometry(36, 36));
    const reflector = new Reflector(reflGeo, {
      clipBias: 0.003,
      textureWidth: 1024,
      textureHeight: 1024,
      color: 0x3b4450,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.y = -0.003;
    reflector.userData.skipBloomOcclude = true;
    group.add(reflector);
    disposables.push(reflector);

    // Semi-transparent dark epoxy overlay over reflector for authentic wet dark sheen
    const overlayGeo = track(new THREE.PlaneGeometry(46, 46));
    overlayGeo.rotateX(-Math.PI / 2);
    const overlayMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b0f14,
        map: floorTex,
        metalness: 0.55,
        roughness: 0.22,
        transparent: true,
        opacity: 0.72,
        envMapIntensity: 0.65,
      })
    );
    const overlayFloor = new THREE.Mesh(overlayGeo, overlayMat);
    overlayFloor.receiveShadow = true;
    group.add(overlayFloor);
  } else {
    // Mobile / low-end floor: zero reflector overhead
    const floorGeo = track(new THREE.PlaneGeometry(46, 46));
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0f141b,
        map: floorTex,
        metalness: 0.35,
        roughness: 0.34,
        envMapIntensity: 0.6,
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = !isSoftwareGl;
    group.add(floorMesh);
  }

  // Blurred Contact Shadow Decal directly under car
  const shadowW = 3.2;
  const shadowH = 5.9;
  const shadowTex = track(createContactShadowTexture(shadowW, shadowH));
  const shadowGeo = track(new THREE.PlaneGeometry(shadowW, shadowH));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    })
  );
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.y = 0.005;
  shadowMesh.userData.skipBloomOcclude = true;
  group.add(shadowMesh);

  // Subtle Teal Studio Perimeter Ring on Floor
  const bayRingGeo = track(new THREE.RingGeometry(3.16, 3.22, 72));
  bayRingGeo.rotateX(-Math.PI / 2);
  const underGlowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x12b5a8,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
  );
  const bayRing = new THREE.Mesh(bayRingGeo, underGlowMat);
  bayRing.position.y = 0.008;
  bayRing.userData.skipBloomOcclude = true;
  group.add(bayRing);

  // --- 2. Overhead Large Soft RectAreaLight + Teal Rim Light ---
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();

    // Long overhead softbox for silky uninterrupted reflection streaks on hood & roof
    const overheadSoftbox = new THREE.RectAreaLight(0xf6fbff, 3.2, 2.8, 7.6);
    overheadSoftbox.position.set(0, 3.6, 0.2);
    overheadSoftbox.lookAt(0, 0.4, 0.2);
    group.add(overheadSoftbox);

    // Subtle side softboxes sculpting door curves & shoulder creases
    const leftFlankBox = new THREE.RectAreaLight(0xeef6ff, 1.35, 6.2, 1.2);
    leftFlankBox.position.set(-4.4, 1.45, 0.1);
    leftFlankBox.lookAt(0, 0.72, 0.1);
    group.add(leftFlankBox);

    const rightFlankBox = new THREE.RectAreaLight(0xdff8f5, 1.25, 6.2, 1.2);
    rightFlankBox.position.set(4.4, 1.45, 0.1);
    rightFlankBox.lookAt(0, 0.72, 0.1);
    group.add(rightFlankBox);
  }

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0b1218, 0.48);
  group.add(hemi);

  // Soft shadow key light (2048 desktop / 1024 mobile)
  const keyLight = new THREE.DirectionalLight(0xfffaf4, 1.65);
  keyLight.position.set(4.6, 7.5, 5.2);
  if (!isSoftwareGl) {
    const shadowSize = isMobileOrLowEnd ? 1024 : 2048;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 1.5;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -3.6;
    keyLight.shadow.camera.right = 3.6;
    keyLight.shadow.camera.top = 3.6;
    keyLight.shadow.camera.bottom = -3.6;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
  }
  group.add(keyLight);

  // Soft front fill keeping black matte rims & kidney grilles crisp
  const frontFill = new THREE.DirectionalLight(0xdbeafe, 0.65);
  frontFill.position.set(-4.8, 3.2, 5.0);
  group.add(frontFill);

  // Signature CARSBERG TEAL rim light from behind carving roofline & rear haunches
  const tealRimLight = new THREE.DirectionalLight(0x1fd1c2, 1.85);
  tealRimLight.position.set(-3.8, 3.8, -5.8);
  group.add(tealRimLight);

  const setAccentColor = (hex: string) => {
    underGlowMat.color.set(hex);
  };

  const dispose = () => {
    for (const item of disposables) {
      item.dispose();
    }
  };

  return { group, underGlowMat, setAccentColor, dispose };
}
