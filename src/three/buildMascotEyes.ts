import * as THREE from 'three';

export interface MascotEyesRig {
  group: THREE.Group;
  update: (dt: number, pointerX: number, pointerY: number) => void;
  dispose: () => void;
}

const TEX_W = 1024;
const TEX_H = 512;

/**
 * Draws the complete CARSBERG windshield mascot face onto a single seamless
 * high-resolution CanvasTexture matching the reference turnaround:
 * - Full-width pure white sclera edge-to-edge (no vertical divider line)
 * - Two large close-set glossy eyes with rich teal/aqua irises & large black pupils
 * - Soft realistic drop shadow cast by the sculpted brow onto sclera & irises
 * - Continuous satin-obsidian furrowed brow with rounded center V-notch crease
 * - Smooth natural blink by lowering the brow contour across the eyes
 */
function renderMascotFace(
  ctx: CanvasRenderingContext2D,
  pupilShiftX: number,
  pupilShiftY: number,
  blinkAmt: number
): void {
  const w = TEX_W;
  const h = TEX_H;

  ctx.clearRect(0, 0, w, h);

  // --- 1. Full-width bright white sclera with subtle recessed side/bottom shading ---
  const scleraGrad = ctx.createLinearGradient(0, h * 0.35, 0, h);
  scleraGrad.addColorStop(0, '#dde4ea');
  scleraGrad.addColorStop(0.22, '#f9fbfd');
  scleraGrad.addColorStop(0.76, '#ffffff');
  scleraGrad.addColorStop(1, '#dce4ec');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient occlusion near the left & right A-pillar edges
  const leftAO = ctx.createLinearGradient(0, 0, w * 0.14, 0);
  leftAO.addColorStop(0, 'rgba(10, 18, 26, 0.32)');
  leftAO.addColorStop(1, 'rgba(10, 18, 26, 0)');
  ctx.fillStyle = leftAO;
  ctx.fillRect(0, 0, w * 0.14, h);

  const rightAO = ctx.createLinearGradient(w, 0, w * 0.86, 0);
  rightAO.addColorStop(0, 'rgba(10, 18, 26, 0.32)');
  rightAO.addColorStop(1, 'rgba(10, 18, 26, 0)');
  ctx.fillStyle = rightAO;
  ctx.fillRect(w * 0.86, 0, w * 0.14, h);

  // --- 2. Twin large close-set glossy turquoise-teal irises + jet-black pupils ---
  const eyeCentersX = [w * 0.372, w * 0.628];
  const eyeBaseY = h * 0.745;
  const irisR = h * 0.188;

  for (const baseX of eyeCentersX) {
    const cx = baseX + pupilShiftX * w;
    const cy = eyeBaseY + pupilShiftY * h;

    // Subtle soft contact shadow halo around iris on the white sclera
    const halo = ctx.createRadialGradient(cx, cy, irisR * 0.86, cx, cy, irisR * 1.12);
    halo.addColorStop(0, 'rgba(3, 28, 26, 0.28)');
    halo.addColorStop(1, 'rgba(3, 28, 26, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, irisR * 1.12, 0, Math.PI * 2);
    ctx.fill();

    // Dark outer limbal ring
    ctx.fillStyle = '#031f1e';
    ctx.beginPath();
    ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Rich CARSBERG teal iris base gradient (deep top -> vibrant turquoise bottom)
    const irisGrad = ctx.createLinearGradient(cx, cy - irisR * 0.9, cx, cy + irisR * 0.95);
    irisGrad.addColorStop(0, '#043c38');
    irisGrad.addColorStop(0.38, '#0b8f85');
    irisGrad.addColorStop(0.75, '#12b5a8');
    irisGrad.addColorStop(1, '#26ece0');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, irisR * 0.91, 0, Math.PI * 2);
    ctx.fill();

    // Luminous aqua-cyan lower jewel crescent inside the iris
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, irisR * 0.88, 0, Math.PI * 2);
    ctx.clip();
    const glow = ctx.createRadialGradient(
      cx,
      cy + irisR * 0.62,
      irisR * 0.08,
      cx,
      cy + irisR * 0.55,
      irisR * 0.72
    );
    glow.addColorStop(0, 'rgba(110, 255, 246, 0.72)');
    glow.addColorStop(0.55, 'rgba(18, 210, 198, 0.25)');
    glow.addColorStop(1, 'rgba(18, 210, 198, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);

    // Fine delicate radial iris texture lines
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(185, 255, 248, 0.14)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * irisR * 0.56, Math.sin(a) * irisR * 0.56);
      ctx.lineTo(Math.cos(a) * irisR * 0.88, Math.sin(a) * irisR * 0.88);
      ctx.stroke();
    }
    ctx.restore();

    // Large pure jet-black pupil matching the expressive reference proportions
    ctx.fillStyle = '#020406';
    ctx.beginPath();
    ctx.arc(cx, cy - irisR * 0.04, irisR * 0.58, 0, Math.PI * 2);
    ctx.fill();

    // Crisp subtle glossy upper-left specular catchlight on iris/pupil edge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.beginPath();
    ctx.ellipse(
      cx - irisR * 0.42,
      cy - irisR * 0.30,
      irisR * 0.11,
      irisR * 0.075,
      -0.55,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Tiny subtle lower-right soft reflection hint
    ctx.fillStyle = 'rgba(220, 255, 252, 0.32)';
    ctx.beginPath();
    ctx.arc(cx + irisR * 0.32, cy + irisR * 0.38, irisR * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- 3. Lower windshield seal trim right along cowl edge ---
  const cowlGrad = ctx.createLinearGradient(0, h * 0.945, 0, h);
  cowlGrad.addColorStop(0, 'rgba(10, 14, 18, 0)');
  cowlGrad.addColorStop(0.55, 'rgba(10, 14, 18, 0.42)');
  cowlGrad.addColorStop(1, 'rgba(6, 9, 12, 0.92)');
  ctx.fillStyle = cowlGrad;
  ctx.fillRect(0, h * 0.945, w, h * 0.055);

  // --- 4. Sculpted continuous dark charcoal/obsidian furrowed brow + drop shadow ---
  const outerY = THREE.MathUtils.lerp(h * 0.435, h * 0.995, blinkAmt);
  const innerY = THREE.MathUtils.lerp(h * 0.585, h * 1.02, blinkAmt);
  const notchY = THREE.MathUtils.lerp(h * 0.535, h * 0.995, blinkAmt);

  const traceBrowPath = (yShift = 0) => {
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(w + 2, -2);
    ctx.lineTo(w + 2, outerY + yShift);
    // Right brow sweeping smoothly down into confident center furrow
    ctx.bezierCurveTo(
      w * 0.78,
      outerY + (innerY - outerY) * 0.48 + yShift,
      w * 0.62,
      innerY + yShift * 0.95,
      w * 0.522,
      innerY + yShift
    );
    // Rounded sculpted V-notch right between the eyes
    ctx.quadraticCurveTo(w * 0.506, innerY + yShift, w * 0.50, notchY + yShift);
    ctx.quadraticCurveTo(w * 0.494, innerY + yShift, w * 0.478, innerY + yShift);
    // Left brow sweeping smoothly outward toward left A-pillar
    ctx.bezierCurveTo(
      w * 0.38,
      innerY + yShift * 0.95,
      w * 0.22,
      outerY + (innerY - outerY) * 0.48 + yShift,
      -2,
      outerY + yShift
    );
    ctx.closePath();
  };

  // Realistic soft cast shadow below the brow onto the white sclera & upper irises
  if (blinkAmt < 0.96) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 16;
    traceBrowPath(0);
    ctx.fillStyle = '#121519';
    ctx.fill();
    ctx.restore();
  }

  // Sculpted satin-obsidian brow body fill with vertical studio sheen
  ctx.save();
  traceBrowPath(0);
  ctx.clip();

  const browMaxY = Math.max(innerY, outerY) + 10;
  const browGrad = ctx.createLinearGradient(0, 0, 0, browMaxY);
  browGrad.addColorStop(0.0, '#0d1014');
  browGrad.addColorStop(0.24, '#2a2e34');
  browGrad.addColorStop(0.55, '#3b4047');
  browGrad.addColorStop(0.84, '#23272c');
  browGrad.addColorStop(1.0, '#0b0d10');
  ctx.fillStyle = browGrad;
  ctx.fillRect(0, 0, w, browMaxY);

  // Subtle wide studio horizontal highlight across upper-mid brow
  const sheen = ctx.createRadialGradient(
    w * 0.50,
    browMaxY * 0.48,
    w * 0.06,
    w * 0.50,
    browMaxY * 0.48,
    w * 0.56
  );
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  sheen.addColorStop(0.65, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, browMaxY);

  // Darken extreme left & right brow corners for 3D curved wrap depth
  const browSideL = ctx.createLinearGradient(0, 0, w * 0.2, 0);
  browSideL.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  browSideL.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = browSideL;
  ctx.fillRect(0, 0, w * 0.2, browMaxY);

  const browSideR = ctx.createLinearGradient(w, 0, w * 0.8, 0);
  browSideR.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  browSideR.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = browSideR;
  ctx.fillRect(w * 0.8, 0, w * 0.2, browMaxY);

  // Sculpted center furrow crease groove rising slightly above the V-notch
  const grooveGrad = ctx.createLinearGradient(w * 0.5, notchY - h * 0.13, w * 0.5, innerY + 8);
  grooveGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grooveGrad.addColorStop(1, 'rgba(0, 0, 0, 0.72)');
  ctx.strokeStyle = grooveGrad;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, notchY - h * 0.12);
  ctx.lineTo(w * 0.5, notchY + 2);
  ctx.stroke();

  // Delicate glossy highlight on the rounded lower brow lip
  traceBrowPath(-4);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.restore();

  // Crisp outer rim definition along the brow bottom edge
  traceBrowPath(0);
  ctx.strokeStyle = '#07090b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Subtle dark border framing extreme edges so sclera nests cleanly in windshield trim
  ctx.strokeStyle = 'rgba(6, 9, 12, 0.90)';
  ctx.lineWidth = 10;
  ctx.strokeRect(0, 0, w, h);
}

/** Fallback curved band geometry when a loaded GLB has no extractable windshield mesh. */
function buildFallbackCurvedBand(windshieldBox: THREE.Box3): {
  geo: THREE.BufferGeometry;
  position: THREE.Vector3;
  rotationX: number;
} {
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  windshieldBox.getSize(size);
  windshieldBox.getCenter(center);

  const width = Math.max(1.02, Math.min(1.36, size.x * 0.88));
  const slantLen = Math.max(0.42, Math.min(0.66, Math.hypot(size.y, size.z) * 0.68));
  const rakeAngle = -Math.atan2(size.z, Math.max(0.18, size.y)) * 0.92;
  const bowZ = 0.055;

  const geo = new THREE.PlaneGeometry(width, slantLen, 24, 8);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const xNorm = x / (width * 0.5);
    pos.setZ(i, pos.getZ(i) + Math.cos(xNorm * Math.PI * 0.5) * bowZ);
  }
  geo.computeVertexNormals();

  return {
    geo,
    position: new THREE.Vector3(center.x, center.y + 0.01, center.z - 0.02),
    rotationX: Math.max(-1.12, Math.min(-0.62, rakeAngle)),
  };
}

/**
 * Builds CARSBERG's animated mascot eyes mounted flush just behind the loaded GLB
 * front windshield glass so outer clearcoat reflections shine cleanly on top
 * while no roof, A-pillar, mirror, or camera pod ever clips through.
 */
export function buildMascotEyes(
  windshieldBox: THREE.Box3,
  maxAniso = 4,
  conformalGeometry?: THREE.BufferGeometry | null
): MascotEyesRig {
  const group = new THREE.Group();
  group.name = 'carsberg_mascot_eyes';

  const disposables: { dispose: () => void }[] = [];

  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d')!;
  renderMascotFace(ctx, 0, 0, 0);

  const faceTex = new THREE.CanvasTexture(canvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = maxAniso;
  faceTex.generateMipmaps = true;
  disposables.push(faceTex);

  // MeshBasicMaterial keeps the sclera crisp studio-white with zero harsh diagonal shadows
  // while 0xe8edf2 keeps max luminance below bloom threshold (zero stray halo).
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceTex,
    color: 0xe8edf2,
    side: THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(faceMat);

  let meshGeo: THREE.BufferGeometry;
  if (conformalGeometry) {
    meshGeo = conformalGeometry;
  } else {
    const fb = buildFallbackCurvedBand(windshieldBox);
    meshGeo = fb.geo;
    group.position.copy(fb.position);
    group.rotation.x = fb.rotationX;
  }
  disposables.push(meshGeo);

  const faceMesh = new THREE.Mesh(meshGeo, faceMat);
  faceMesh.name = 'carsberg_mascot_eyes_surface';
  faceMesh.castShadow = false;
  faceMesh.receiveShadow = false;
  faceMesh.renderOrder = 2; // Draw strictly before outer windshield glass (renderOrder 4)
  group.add(faceMesh);

  // --- Animation State: Smooth mouse-cursor gaze tracking + natural 4–6s blink ---
  let curShiftX = 0;
  let curShiftY = 0;
  let lastDrawX = 0;
  let lastDrawY = 0;
  let lastDrawBlink = 0;
  let timeUntilBlink = 4.2;
  let blinkElapsed = -1;
  const BLINK_DURATION = 0.24;

  const update = (dt: number, pointerX: number, pointerY: number) => {
    const targetX = THREE.MathUtils.clamp(pointerX, -1, 1) * 0.038;
    const targetY = THREE.MathUtils.clamp(pointerY, -1, 1) * 0.036;

    curShiftX = THREE.MathUtils.damp(curShiftX, targetX, 7.5, dt);
    curShiftY = THREE.MathUtils.damp(curShiftY, targetY, 7.5, dt);

    let blinkAmt = 0;
    if (blinkElapsed < 0) {
      timeUntilBlink -= dt;
      if (timeUntilBlink <= 0) {
        blinkElapsed = 0;
        timeUntilBlink = 4.0 + Math.random() * 2.0;
      }
    } else {
      blinkElapsed += dt;
      const t = Math.min(1, blinkElapsed / BLINK_DURATION);
      const closeFactor = t < 0.42 ? t / 0.42 : 1 - (t - 0.42) / 0.58;
      blinkAmt = closeFactor * closeFactor * (3 - 2 * closeFactor);
      if (t >= 1) {
        blinkElapsed = -1;
        blinkAmt = 0;
      }
    }

    // Redraw canvas texture only when pupil or blink visually changes
    if (
      Math.abs(curShiftX - lastDrawX) > 0.0005 ||
      Math.abs(curShiftY - lastDrawY) > 0.0005 ||
      Math.abs(blinkAmt - lastDrawBlink) > 0.004
    ) {
      lastDrawX = curShiftX;
      lastDrawY = curShiftY;
      lastDrawBlink = blinkAmt;
      renderMascotFace(ctx, curShiftX, curShiftY, blinkAmt);
      faceTex.needsUpdate = true;
    }
  };

  const dispose = () => {
    for (const item of disposables) {
      item.dispose();
    }
  };

  return { group, update, dispose };
}
