import * as THREE from 'three';

/**
 * Procedural Automotive PBR Textures & Fallback Studio PMREM Environment.
 * Zero external file dependencies; used by the GLB loader and studio fallback.
 */

export interface ProceduralTextureSet {
  paintFlakeNormal: THREE.CanvasTexture;
  carbonAlbedo: THREE.CanvasTexture;
  carbonNormal: THREE.CanvasTexture;
  rotorAlbedo: THREE.CanvasTexture;
  rotorRoughness: THREE.CanvasTexture;
  tireTreadBump: THREE.CanvasTexture;
  licensePlateAlbedo: THREE.CanvasTexture;
  dispose: () => void;
}

/** Fine micro-flake tangent-space normal map for wet glossy metallic clearcoat. */
function createPaintFlakeNormalMap(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    const isFlake = rand() > 0.6;
    const nx = isFlake ? 128 + (rand() - 0.5) * 32 : 128 + (rand() - 0.5) * 6;
    const ny = isFlake ? 128 + (rand() - 0.5) * 32 : 128 + (rand() - 0.5) * 6;
    data[idx] = Math.max(0, Math.min(255, Math.round(nx)));
    data[idx + 1] = Math.max(0, Math.min(255, Math.round(ny)));
    data[idx + 2] = 248;
    data[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.anisotropy = maxAniso;
  return tex;
}

/** Dark 2x2 diagonal twill woven carbon-fiber albedo and matching normal map. */
function createCarbonFiberMaps(maxAniso: number): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 128;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d')!;

  aCtx.fillStyle = '#0c0f14';
  aCtx.fillRect(0, 0, size, size);
  nCtx.fillStyle = 'rgb(128,128,255)';
  nCtx.fillRect(0, 0, size, size);

  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const gx = x / cell;
      const gy = y / cell;
      const diag = (gx + gy) % 4;
      const isWarp = diag < 2;

      const grad = isWarp
        ? aCtx.createLinearGradient(x, y, x + cell, y)
        : aCtx.createLinearGradient(x, y, x, y + cell);
      if (isWarp) {
        grad.addColorStop(0, '#0d1015');
        grad.addColorStop(0.5, '#2b323f');
        grad.addColorStop(1, '#0d1015');
        nCtx.fillStyle = 'rgb(158,128,245)';
      } else {
        grad.addColorStop(0, '#080b0f');
        grad.addColorStop(0.5, '#191e27');
        grad.addColorStop(1, '#080b0f');
        nCtx.fillStyle = 'rgb(128,158,245)';
      }
      aCtx.fillStyle = grad;
      aCtx.fillRect(x, y, cell, cell);
      nCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(14, 14);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = maxAniso;

  const normal = new THREE.CanvasTexture(normalCanvas);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(14, 14);
  normal.anisotropy = maxAniso;

  return { albedo, normal };
}

/** Cross-drilled, radially brushed steel brake rotor textures. */
function createBrakeRotorMaps(maxAniso: number): {
  albedo: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const aCtx = aCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  aCtx.fillStyle = '#8b939f';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#555555';
  rCtx.fillRect(0, 0, size, size);

  for (let rad = 95; rad < 245; rad += 2.5) {
    const shade = 142 + Math.round(Math.sin(rad * 0.7) * 24);
    aCtx.strokeStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    aCtx.lineWidth = 1.6;
    aCtx.beginPath();
    aCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    aCtx.stroke();

    const rShade = 70 + Math.round(Math.cos(rad * 0.9) * 28);
    rCtx.strokeStyle = `rgb(${rShade},${rShade},${rShade})`;
    rCtx.lineWidth = 1.5;
    rCtx.beginPath();
    rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    rCtx.stroke();
  }

  aCtx.fillStyle = '#1b1f27';
  aCtx.beginPath();
  aCtx.arc(cx, cy, 96, 0, Math.PI * 2);
  aCtx.fill();

  aCtx.fillStyle = '#0d1015';
  rCtx.fillStyle = '#ffffff';
  const numSpokes = 14;
  for (let i = 0; i < numSpokes; i++) {
    const baseAngle = (i / numSpokes) * Math.PI * 2;
    for (let h = 0; h < 4; h++) {
      const dist = 122 + h * 30;
      const ang = baseAngle + h * 0.085;
      const hx = cx + Math.cos(ang) * dist;
      const hy = cy + Math.sin(ang) * dist;
      aCtx.beginPath();
      aCtx.arc(hx, hy, 4.5, 0, Math.PI * 2);
      aCtx.fill();
      rCtx.beginPath();
      rCtx.arc(hx, hy, 4.8, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(aCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(rCanvas);
  roughness.anisotropy = maxAniso;

  return { albedo, roughness };
}

/** Asymmetric sport tire tread & shoulder bump map. */
function createTireTreadBumpMap(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#202020';
  ctx.fillRect(0, 68, size, 12);
  ctx.fillRect(0, 118, size, 16);
  ctx.fillRect(0, 174, size, 12);

  ctx.strokeStyle = '#303030';
  ctx.lineWidth = 5;
  for (let x = -32; x < size + 32; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x + 24, 66);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 12, 188);
    ctx.lineTo(x + 36, 234);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

/** Matte-black showroom license plate with bold white "CARSBERG" lettering. */
export function createCarsbergPlateTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07090c';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, w - 14, h - 14);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 72px "Space Grotesk", "Arial Narrow", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CARSBERG', w / 2, h / 2 + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/** Creates all procedural automotive PBR textures in one disposable bundle. */
export function createAutomotiveTextureSet(maxAniso: number): ProceduralTextureSet {
  const paintFlakeNormal = createPaintFlakeNormalMap(maxAniso);
  const carbon = createCarbonFiberMaps(maxAniso);
  const rotor = createBrakeRotorMaps(maxAniso);
  const tireTreadBump = createTireTreadBumpMap(maxAniso);
  const licensePlateAlbedo = createCarsbergPlateTexture(maxAniso);

  return {
    paintFlakeNormal,
    carbonAlbedo: carbon.albedo,
    carbonNormal: carbon.normal,
    rotorAlbedo: rotor.albedo,
    rotorRoughness: rotor.roughness,
    tireTreadBump,
    licensePlateAlbedo,
    dispose: () => {
      paintFlakeNormal.dispose();
      carbon.albedo.dispose();
      carbon.normal.dispose();
      rotor.albedo.dispose();
      rotor.roughness.dispose();
      tireTreadBump.dispose();
      licensePlateAlbedo.dispose();
    },
  };
}

/**
 * Fallback procedural CARSBERG Detailing Studio PMREM environment map used if
 * /hdri/studio.hdr is not yet placed in public/hdri/studio.hdr.
 */
export function createDetailingStudioEnvMap(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0f16);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T): T => {
    disposables.push(x);
    return x;
  };

  const roomGeo = track(new THREE.BoxGeometry(24, 12, 24));
  const roomMat = track(
    new THREE.MeshBasicMaterial({ color: 0x0d121a, side: THREE.BackSide })
  );
  const room = new THREE.Mesh(roomGeo, roomMat);
  room.position.y = 4;
  envScene.add(room);

  // Overhead studio softbox strip creating long wet reflections across hood & roof
  const overheadMat = track(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.5, 2.65) })
  );
  const overheadStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(3.2, 12)), overheadMat);
  overheadStrip.position.set(0, 8.2, 0);
  overheadStrip.rotation.x = Math.PI / 2;
  envScene.add(overheadStrip);

  // Elongated horizontal side softboxes carving crisp highlights along doors & fenders
  const sideStripGeo = track(new THREE.PlaneGeometry(14, 1.4));
  const warmSoftboxMat = track(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.72, 1.65) })
  );
  const coolSoftboxMat = track(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.68, 1.85) })
  );

  const leftStrip = new THREE.Mesh(sideStripGeo, warmSoftboxMat);
  leftStrip.position.set(-9.5, 2.6, 0);
  leftStrip.rotation.y = Math.PI / 2;
  envScene.add(leftStrip);

  const rightStrip = new THREE.Mesh(sideStripGeo, coolSoftboxMat);
  rightStrip.position.set(9.5, 2.6, 0);
  rightStrip.rotation.y = -Math.PI / 2;
  envScene.add(rightStrip);

  // Teal studio rim accent strip behind car
  const tealMat = track(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.14, 1.15, 1.05) })
  );
  const tealStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(11, 0.7)), tealMat);
  tealStrip.position.set(0, 2.1, -10.5);
  envScene.add(tealStrip);

  const frontPanel = new THREE.Mesh(track(new THREE.PlaneGeometry(10, 2.2)), warmSoftboxMat);
  frontPanel.position.set(0, 3.6, 10.5);
  frontPanel.rotation.y = Math.PI;
  envScene.add(frontPanel);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();

  for (const d of disposables) d.dispose();
  return envRT;
}
