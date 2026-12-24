import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { VignetteShader } from 'three/examples/jsm/shaders/VignetteShader.js';
import { useCockpit } from '@/src/context/CockpitContext';
import {
  loadCarModel,
  LIGHTS_BLOOM_LAYER,
  type LoadedCarRig,
} from '@/src/three/loadCarModel';
import {
  buildDetailingStudio,
  loadStudioEnvironment,
  type StudioRig,
} from '@/src/three/buildDetailingStudio';
import { sampleCameraChoreography } from '@/src/three/cameraChoreography';
import { SafeImage } from '@/src/components/shared/SafeImage';
import { assetUrl } from '@/src/lib/assetUrl';

// Pre-allocated module-level scratch vectors to guarantee zero GC in render loop
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0.72, 0.2);

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probe = document.createElement('canvas');
    const gl =
      probe.getContext('webgl2') ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererStr
    );
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function detectLowEndOrMobile(isSoftwareGl: boolean): boolean {
  if (isSoftwareGl) return true;
  if (typeof window === 'undefined') return false;
  const isTouchMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    window.innerWidth < 768;
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4;
  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  const lowMemory =
    typeof navWithMem.deviceMemory === 'number' && navWithMem.deviceMemory <= 4;
  return isTouchMobile || lowCores || lowMemory;
}

type ModelLoadState = 'loading' | 'loaded' | 'missing';

interface CarStage3DProps {
  /** Callback emitting active scroll chapter ID when scroll crosses chapter boundaries */
  onChapterChange?: (chapterId: string) => void;
}

/**
 * Full-viewport persistent Three.js WebGL Car Stage.
 * Loads /models/car.glb with GLTFLoader + DRACOLoader, maps PBR materials by name,
 * renders animated windshield mascot eyes, HDRI/RectAreaLight/Reflector dark studio,
 * selective bloom for headlights & taillights, SMAA, vignette, and OutputPass.
 */
export function CarStage3D({ onChapterChange }: CarStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    paintFinish,
    shieldExploded,
    headlightsOn,
    steerAngle,
    driveModeConfig,
    entryOpen,
    entrySessionId,
  } = useCockpit();

  const [fallbackActive, setFallbackActive] = useState(false);
  const [loadState, setLoadState] = useState<ModelLoadState>('loading');
  const [loadPct, setLoadPct] = useState(0);

  // Latest reactive cockpit state mirrored into refs so the WebGL loop reads without re-mounting
  const stateRef = useRef({
    paintFinish,
    shieldExploded,
    headlightsOn,
    steerAngle,
    ambientHex: driveModeConfig.ambientHex,
    scrollProgress: 0,
    scrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
  });

  const carRigRef = useRef<LoadedCarRig | null>(null);
  const studioRigRef = useRef<StudioRig | null>(null);
  const prevEntryOpenRef = useRef<boolean>(entryOpen);
  const prevEntrySessionRef = useRef<number>(entrySessionId);
  const onChapterChangeRef = useRef(onChapterChange);
  onChapterChangeRef.current = onChapterChange;

  // Keep refs and material properties synced with CockpitContext
  useEffect(() => {
    stateRef.current.paintFinish = paintFinish;
    carRigRef.current?.applyPaint(paintFinish);
  }, [paintFinish]);

  useEffect(() => {
    stateRef.current.shieldExploded = shieldExploded;
  }, [shieldExploded]);

  useEffect(() => {
    stateRef.current.headlightsOn = headlightsOn;
    carRigRef.current?.setHeadlights(headlightsOn);
  }, [headlightsOn]);

  // Connect Start button / door ignition reveal to the DRL sweep + beam fade-in startup sequence
  useEffect(() => {
    const justRevealed = prevEntryOpenRef.current && !entryOpen;
    const sessionBumpedWhileVisible =
      !entryOpen && entrySessionId !== prevEntrySessionRef.current;

    if (justRevealed || sessionBumpedWhileVisible) {
      carRigRef.current?.triggerHeadlightStartup();
    }

    prevEntryOpenRef.current = entryOpen;
    prevEntrySessionRef.current = entrySessionId;
  }, [entryOpen, entrySessionId]);

  useEffect(() => {
    stateRef.current.steerAngle = steerAngle;
  }, [steerAngle]);

  useEffect(() => {
    stateRef.current.ambientHex = driveModeConfig.ambientHex;
    carRigRef.current?.setAmbientColor(driveModeConfig.ambientHex);
    studioRigRef.current?.setAccentColor(driveModeConfig.ambientHex);
  }, [driveModeConfig.ambientHex]);

  // Listen to page scroll & gentle mouse parallax / mascot eye tracking
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const onScroll = () => {
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;

      stateRef.current.scrollProgress = Math.max(0, Math.min(1, currentY / maxScroll));
      stateRef.current.scrollVelocity = THREE.MathUtils.clamp((dy / dt) * 14, -18, 18);

      // Smoothly yield manual drag offset when user scrolls to follow choreography
      stateRef.current.dragYaw *= 0.85;
      stateRef.current.dragPitch *= 0.85;

      lastScrollY = currentY;
      lastTime = now;
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      stateRef.current.pointerX = nx;
      stateRef.current.pointerY = ny;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Initialize Three.js WebGL Renderer, Dark Glossy Studio Bay, and GLB Car Loader
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported || prefersReducedMotion) {
      setFallbackActive(true);
      return;
    }
    const isLowEnd = detectLowEndOrMobile(isSoftwareGl);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b0f14');
    scene.fog = new THREE.FogExp2('#0b0f14', 0.048);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(-2.85, 1.45, 5.15);
    camera.lookAt(_currentLookAt);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : isLowEnd ? Math.min(dpr, 1.5) : Math.min(dpr, 2)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const maxAniso = isSoftwareGl
      ? 1
      : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    let disposeEnv: (() => void) | null = null;
    let studioRig: StudioRig;
    try {
      disposeEnv = loadStudioEnvironment(renderer, scene);
      studioRig = buildDetailingStudio(scene, isSoftwareGl, isLowEnd, maxAniso);
    } catch (err) {
      console.error('[CarStage3D] Failed to build detailing studio:', err);
      disposeEnv?.();
      renderer.dispose();
      setFallbackActive(true);
      return;
    }

    studioRigRef.current = studioRig;
    studioRig.setAccentColor(stateRef.current.ambientHex);

    let disposed = false;

    // Async load /models/car.glb with DRACOLoader and progress reporting
    setLoadState('loading');
    setLoadPct(0);

    loadCarModel({
      modelUrl: assetUrl('/models/car.glb'),
      isMobileOrLowEnd: isLowEnd,
      isSoftwareGl,
      maxAnisotropy: maxAniso,
      onProgress: (pct) => {
        if (!disposed) setLoadPct(Math.max(0, Math.min(100, Math.round(pct))));
      },
    })
      .then((rig) => {
        if (disposed) {
          rig.dispose();
          return;
        }
        carRigRef.current = rig;
        scene.add(rig.root);

        // Apply latest reactive cockpit preferences immediately upon mount
        rig.applyPaint(stateRef.current.paintFinish);
        rig.setHeadlights(stateRef.current.headlightsOn, true);
        rig.setAmbientColor(stateRef.current.ambientHex);

        // Warm up GPU shaders once the car joins the scene
        renderer.compile(scene, camera);

        setLoadPct(100);
        setLoadState('loaded');
      })
      .catch((err) => {
        if (disposed) return;
        console.info(
          '[CARSBERG 3D] /models/car.glb not found yet. Place your GLB file at public/models/car.glb (and optional HDRI at public/hdri/studio.hdr).',
          err
        );
        setLoadState('missing');
      });

    // Desktop-only post-processing: Layer-1 Selective Bloom (headlights + taillights only)
    // + Vignette + SMAAPass + OutputPass. Mobile / software GL render directly for smooth fps.
    const bloomLayer = new THREE.Layers();
    bloomLayer.set(LIGHTS_BLOOM_LAYER);
    const darkMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const darkBg = new THREE.Color(0x000000);
    const savedMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
    const hiddenForBloom: THREE.Object3D[] = [];

    let bloomComposer: EffectComposer | null = null;
    let finalComposer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let mixPass: ShaderPass | null = null;
    let vignettePass: ShaderPass | null = null;
    let smaaPass: SMAAPass | null = null;
    let bloomRT: THREE.WebGLRenderTarget | null = null;
    let finalRT: THREE.WebGLRenderTarget | null = null;

    if (!isLowEnd && !isSoftwareGl) {
      try {
        const pixelRatio = renderer.getPixelRatio();
        const isWebGL2 = renderer.capabilities.isWebGL2;
        const rtType = isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;
        const halfW = Math.max(1, Math.floor(width * 0.5));
        const halfH = Math.max(1, Math.floor(height * 0.5));

        bloomRT = new THREE.WebGLRenderTarget(
          Math.max(1, Math.floor(halfW * pixelRatio)),
          Math.max(1, Math.floor(halfH * pixelRatio)),
          { type: rtType }
        );
        bloomComposer = new EffectComposer(renderer, bloomRT);
        bloomComposer.renderToScreen = false;
        bloomComposer.setPixelRatio(pixelRatio);
        bloomComposer.setSize(halfW, halfH);

        const bloomRenderPass = new RenderPass(scene, camera);
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(halfW, halfH),
          0.42, // subtle LED halo for headlights & taillights only
          0.32,
          0.95
        );
        bloomComposer.addPass(bloomRenderPass);
        bloomComposer.addPass(bloomPass);

        finalRT = new THREE.WebGLRenderTarget(
          Math.max(1, Math.floor(width * pixelRatio)),
          Math.max(1, Math.floor(height * pixelRatio)),
          { type: rtType }
        );
        finalComposer = new EffectComposer(renderer, finalRT);
        finalComposer.setPixelRatio(pixelRatio);
        finalComposer.setSize(width, height);

        const baseRenderPass = new RenderPass(scene, camera);

        // Plain shader descriptor avoids cross-bundle instanceof ShaderMaterial checks
        mixPass = new ShaderPass(
          {
            uniforms: {
              baseTexture: { value: null },
              bloomTexture: { value: null },
            },
            vertexShader: `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform sampler2D baseTexture;
              uniform sampler2D bloomTexture;
              varying vec2 vUv;
              void main() {
                gl_FragColor = texture2D(baseTexture, vUv) + texture2D(bloomTexture, vUv);
              }
            `,
          },
          'baseTexture'
        );
        mixPass.needsSwap = true;

        vignettePass = new ShaderPass(VignetteShader);
        vignettePass.uniforms.offset.value = 1.05;
        vignettePass.uniforms.darkness.value = 0.92;

        smaaPass = new SMAAPass();

        const outputPass = new OutputPass();

        finalComposer.addPass(baseRenderPass);
        finalComposer.addPass(mixPass);
        finalComposer.addPass(vignettePass);
        finalComposer.addPass(smaaPass);
        finalComposer.addPass(outputPass);

        renderer.compile(scene, camera);
      } catch (err) {
        console.warn('[CarStage3D] Post-processing init fallback to direct render:', err);
        smaaPass?.dispose();
        vignettePass?.material.dispose();
        mixPass?.material.dispose();
        bloomPass?.dispose();
        bloomComposer?.dispose();
        finalComposer?.dispose();
        bloomRT?.dispose();
        finalRT?.dispose();
        smaaPass = null;
        vignettePass = null;
        bloomPass = null;
        mixPass = null;
        bloomComposer = null;
        finalComposer = null;
        bloomRT = null;
        finalRT = null;
      }
    }

    // Handle WebGL context loss cleanly
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const onContextRestored = () => {
      setFallbackActive(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    // Responsive ResizeObserver
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (bloomComposer && finalComposer && bloomPass) {
        const pr = renderer.getPixelRatio();
        const halfW = Math.max(1, Math.floor(w * 0.5));
        const halfH = Math.max(1, Math.floor(h * 0.5));
        bloomComposer.setPixelRatio(pr);
        bloomComposer.setSize(halfW, halfH);
        bloomPass.setSize(halfW, halfH);
        finalComposer.setPixelRatio(pr);
        finalComposer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Animation loop with software WebGL frame pacing guard
    let rafId = 0;
    let timeoutId = 0;
    let prevTime = performance.now();
    let wheelAngle = 0;
    let currentShieldLift = 0;
    let lastChapterId = 'hero';

    const glCtx = renderer.getContext() as WebGL2RenderingContext;

    function afterDraw(next: () => void) {
      if (disposed) return;
      if (!isSoftwareGl) {
        rafId = window.requestAnimationFrame(next);
        return;
      }
      if (typeof glCtx.fenceSync === 'function') {
        const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          glCtx.flush();
          const poll = () => {
            if (disposed) {
              glCtx.deleteSync(sync);
              return;
            }
            const status = glCtx.clientWaitSync(sync, 0, 0);
            if (status === glCtx.WAIT_FAILED || status !== glCtx.TIMEOUT_EXPIRED) {
              glCtx.deleteSync(sync);
              timeoutId = window.setTimeout(next, 75);
            } else {
              timeoutId = window.setTimeout(poll, 16);
            }
          };
          poll();
          return;
        }
      }
      timeoutId = window.setTimeout(next, 85);
    }

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const st = stateRef.current;
      st.scrollVelocity = THREE.MathUtils.damp(st.scrollVelocity, 0, 5.5, dt);

      // 1. Sample Scroll-Driven Camera Choreography
      const { chapterId } = sampleCameraChoreography(
        st.scrollProgress,
        _targetCamPos,
        _targetLookAt
      );

      if (chapterId !== lastChapterId) {
        lastChapterId = chapterId;
        onChapterChangeRef.current?.(chapterId);
      }

      // Subtle living studio breathing + gentle pointer parallax
      const idleBreathX = Math.sin(now * 0.00045) * 0.14;
      const idleBreathY = Math.cos(now * 0.00038) * 0.04;
      _targetCamPos.x += idleBreathX + st.pointerX * 0.24;
      _targetCamPos.y += idleBreathY - st.pointerY * 0.1;

      if (camera.aspect < 1.0) {
        _targetCamPos.multiplyScalar(1.32);
        _targetLookAt.x = 0;
      }

      const camLambda = isSoftwareGl ? 6.5 : 4.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, camLambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, camLambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, camLambda, dt);

      _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, camLambda, dt);
      _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, camLambda, dt);
      _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _targetLookAt.z, camLambda, dt);
      camera.lookAt(_currentLookAt);

      // 2. Animate Loaded Car Rig (wheels, steering, PPF shield, headlights, mascot eyes)
      const carRig = carRigRef.current;
      if (carRig) {
        if (Math.abs(st.scrollVelocity) > 0.002) {
          wheelAngle += st.scrollVelocity * 0.9 * dt;
        } else {
          st.scrollVelocity = 0;
        }
        for (const wg of carRig.wheelRollGroups) {
          wg.rotation.x = wheelAngle;
        }
        const targetSteerRad = THREE.MathUtils.degToRad(-st.steerAngle * 0.55);
        for (const fp of carRig.frontWheelPivots) {
          fp.rotation.y = THREE.MathUtils.damp(fp.rotation.y, targetSteerRad, 8, dt);
        }
        if (carRig.steeringWheelMesh) {
          carRig.steeringWheelMesh.rotation.z = THREE.MathUtils.damp(
            carRig.steeringWheelMesh.rotation.z,
            THREE.MathUtils.degToRad(-st.steerAngle * 2.2),
            8,
            dt
          );
        }

        const desiredShield = st.shieldExploded ? 1.0 : 0.0;
        currentShieldLift = THREE.MathUtils.damp(currentShieldLift, desiredShield, 4.5, dt);
        if (!st.shieldExploded && currentShieldLift < 0.015) {
          currentShieldLift = 0;
        }
        carRig.shieldGroup.visible = currentShieldLift > 0.015;
        if (carRig.shieldGroup.visible) {
          carRig.shieldGroup.position.y = currentShieldLift * 0.34;
          carRig.shieldMat.opacity = currentShieldLift * 0.16;
          carRig.shieldWireMat.opacity = currentShieldLift * 0.62;
        }

        carRig.update(dt, st.pointerX, st.pointerY);
      }

      if (bloomComposer && finalComposer && mixPass) {
        try {
          const prevBg = scene.background;
          const prevFog = scene.fog;
          scene.background = darkBg;
          scene.fog = null;

          scene.traverse((obj) => {
            if (obj.userData.skipBloomOcclude) {
              if (obj.visible) {
                obj.visible = false;
                hiddenForBloom.push(obj);
              }
              return;
            }
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh && !bloomLayer.test(mesh.layers)) {
              savedMaterials.set(mesh, mesh.material);
              mesh.material = darkMaterial;
            }
          });

          bloomComposer.render();

          savedMaterials.forEach((mat, mesh) => {
            mesh.material = mat;
          });
          savedMaterials.clear();
          for (let i = 0; i < hiddenForBloom.length; i++) {
            hiddenForBloom[i].visible = true;
          }
          hiddenForBloom.length = 0;
          scene.background = prevBg;
          scene.fog = prevFog;

          if (mixPass.uniforms && mixPass.uniforms.bloomTexture) {
            mixPass.uniforms.bloomTexture.value = bloomComposer.readBuffer.texture;
          }
          finalComposer.render();
        } catch (err) {
          console.warn('[CarStage3D] Selective bloom render error, falling back:', err);
          savedMaterials.forEach((mat, mesh) => {
            mesh.material = mat;
          });
          savedMaterials.clear();
          for (let i = 0; i < hiddenForBloom.length; i++) {
            hiddenForBloom[i].visible = true;
          }
          hiddenForBloom.length = 0;
          bloomComposer = null;
          finalComposer = null;
          mixPass = null;
          renderer.render(scene, camera);
        }
      } else {
        renderer.render(scene, camera);
      }
      afterDraw(tick);
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      const activeCar = carRigRef.current;
      carRigRef.current = null;
      studioRigRef.current = null;
      activeCar?.dispose();
      studioRig.dispose();
      disposeEnv?.();
      darkMaterial.dispose();
      smaaPass?.dispose();
      vignettePass?.material.dispose();
      mixPass?.material.dispose();
      bloomPass?.dispose();
      bloomComposer?.dispose();
      finalComposer?.dispose();
      bloomRT?.dispose();
      finalRT?.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallbackActive) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-[#0b0f14]"
        aria-hidden="true"
      >
        <SafeImage
          src="/src/assets/images/cockpit_driver_entry_1795796506483.jpg"
          alt="CARSBERG Mysuru detailing bay showcase"
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0f14]/40 via-transparent to-[#0b0f14]/75" />
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none select-none bg-[#0b0f14]"
      aria-hidden="true"
    >
      <div ref={containerRef} className="h-full w-full" />

      {loadState === 'loading' && (
        <div className="absolute inset-x-0 bottom-24 flex justify-center px-4">
          <div className="flex flex-col items-center gap-2 rounded-sm border border-[#12b5a8]/35 bg-[#0b0f14]/90 px-5 py-3 text-center shadow-2xl">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/90">
              <span>Loading 3D Studio Vehicle</span>
              <span className="font-mono text-[#12b5a8]">{loadPct}%</span>
            </div>
            <div className="h-[2px] w-48 overflow-hidden bg-white/15">
              <div
                className="h-full bg-[#12b5a8] transition-all duration-150"
                style={{ width: `${loadPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {loadState === 'missing' && (
        <div className="absolute inset-x-0 bottom-24 flex justify-center px-4">
          <div className="max-w-md rounded-sm border border-[#12b5a8]/40 bg-[#0b0f14]/90 px-5 py-3.5 text-center shadow-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#12b5a8]">
              3D Vehicle Model Required
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              Place your model at{' '}
              <span className="font-mono text-white">public/models/car.glb</span> and
              optional studio HDRI at{' '}
              <span className="font-mono text-white">public/hdri/studio.hdr</span>, then
              refresh.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
