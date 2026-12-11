'use client';

/**
 * AR experience orchestrator. Three tiers, chosen by capability and by the
 * visitor:
 *   1. WebXR immersive-ar with hit-test surface placement (+ dom-overlay UI)
 *   2. Camera passthrough with the real 3D stage overlay (iOS & Android)
 *   3. Plain 3D stage on the site background (no camera / denied / desktop)
 * Interactions: tap to select, tap the table to place the stage (camera/stage
 * tiers), drag any screen to place it where you like, drag to rotate, pinch to
 * scale, two-finger drag to move, section navigation, re-place, exit to the
 * normal website.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { motion } from 'framer-motion';
import Link from 'next/link';
import SafeCanvas from '../SafeCanvas';
import { capabilityReport, getCameraAPI } from './capability';
import { startXR, getHitPose } from './xrSession';
import { attachGestures } from './controls';
import ArStage from './scene/ArStage';
import ExperienceGate from './ExperienceGate';
import { publicAsset } from '@/app/lib/publicAsset';
import { VkjLogo, IconPill, TechStrip, RingStack, ProjectMiniCarousel, BottomNav, ArHints } from './NeonUi';
import { Box, X } from 'lucide-react';

function CanvasBridge({ onReady }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    onReady && onReady({ gl, camera });
  }, [gl, camera, onReady]);
  return null;
}

const MESSAGES = {
  permission: 'The AR session was declined — continuing in the best available mode.',
  unsupported: 'WebXR is not available on this browser — continuing with the best available mode.',
  render: 'The immersive session could not start here — continuing in the fallback mode.',
  'hit-test': 'Surface detection is unavailable here — continuing without surface placement.',
  insecure: 'A secure (HTTPS) connection is required for camera/WebXR features.',
};

export default function ARExperience() {
  const [report, setReport] = useState(null);
  const [phase, setPhase] = useState('detecting'); // detecting | gate | running
  const [tier, setTier] = useState(null); // xr | camera | stage
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('');
  const [notice, setNotice] = useState('');
  const [section, setSection] = useState('intro');
  const [placed, setPlaced] = useState(false);
  const [placing, setPlacing] = useState(false); // camera/stage: tap-to-place mode
  const [toast, setToast] = useState('');
  const [glCtx, setGlCtx] = useState(null);

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const glRef = useRef(null);
  const sessionRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const tierRef = useRef(null);
  const placedRef = useRef(false);
  const placingRef = useRef(false);
  const sectionRef = useRef('intro');
  const panelPosRef = useRef({}); // per-section content panel positions (drag placements)
  const toastRef = useRef(null);
  tierRef.current = tier;
  placedRef.current = placed;
  placingRef.current = placing;
  sectionRef.current = section;

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(''), 2400);
  }, []);

  // ── capability detection (no permission touched) ──
  useEffect(() => {
    let alive = true;
    capabilityReport().then((r) => {
      if (!alive) return;
      setReport(r);
      setPhase('gate');
    });
    return () => {
      alive = false;
    };
  }, []);

  const cleanup = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const handleAction = useCallback((action) => {
    if (!action || action.type === 'noop') return;
    if (action.type === 'url') {
      window.open(action.url, '_blank', 'noopener');
    } else if (action.type === 'cv') {
      window.open(publicAsset('resume.pdf'), '_blank', 'noopener');
    } else if (action.type === 'section') {
      setSection(action.id);
    } else if (action.type === 're-place') {
      if (tierRef.current === 'xr') setPlaced(false);
      else setPlacing(true);
    }
  }, []);

  // ── tap picking (camera/stage tiers + xr overlay taps) ──
  // Returns true when the tap hit an interactive panel.
  const pickAt = useCallback(
    (clientX, clientY) => {
      const { gl, camera } = glRef.current || {};
      const root = stageRef.current;
      if (!gl || !camera || !root) return false;
      const rect = gl.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      for (const hit of hits) {
        let o = hit.object;
        while (o) {
          if (o.userData && typeof o.userData.action === 'function') {
            o.userData.action();
            return true;
          }
          o = o.parent;
        }
      }
      return false;
    },
    []
  );

  // ── tap-to-place: anchor the whole hologram stage at the tapped table spot ──
  const placeAt = useCallback(
    (clientX, clientY) => {
      const { gl, camera } = glRef.current || {};
      const stage = stageRef.current;
      if (!gl || !camera || !stage) return;
      const rect = gl.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(ndc, camera);
      // intersect the hologram "table" plane (the stage's ground level)
      const planeY = stage.position.y;
      const dirY = raycaster.ray.direction.y;
      const t = Math.abs(dirY) > 1e-4 ? (planeY - raycaster.ray.origin.y) / dirY : -1;
      const valid = t > 0.6 && t < 3.6;
      const dist = valid ? t : 2.2;
      const p = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, dist);
      stage.position.x = THREE.MathUtils.clamp(p.x, -2.2, 2.2);
      stage.position.z = THREE.MathUtils.clamp(p.z, -2.6, 2.2);
      setPlacing(false);
      showToast('Holograms placed — drag any screen to fine-tune');
    },
    [showToast]
  );

  // ── drag-placeable screen pick (station cards + the content panel) ──
  const findDragTarget = useCallback((clientX, clientY) => {
    const { gl, camera } = glRef.current || {};
    const root = stageRef.current;
    if (!gl || !camera || !root) return null;
    const rect = gl.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(root.children, true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && o !== root) {
        if (o.userData && o.userData.dragId) return { obj: o, depth: hit.distance };
        o = o.parent;
      }
    }
    return null;
  }, []);

  const pickCenter = useCallback(() => {
    const { gl, camera } = glRef.current || {};
    const root = stageRef.current;
    if (!gl || !camera || !root) return;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(root.children, true);
    for (const hit of hits) {
      let o = hit.object;
      while (o) {
        if (o.userData && typeof o.userData.action === 'function') {
          o.userData.action();
          return;
        }
        o = o.parent;
      }
    }
  }, []);

  // ── gestures (drag a screen to place it / rotate / pinch scale / pan / tap) ──
  useEffect(() => {
    if (phase !== 'running' || !containerRef.current) return undefined;
    const t = tierRef.current;
    const detach = attachGestures(containerRef.current, {
      onDrag: t === 'xr' ? undefined : (dx, dy, grab) => {
        const stage = stageRef.current;
        if (!stage) return;
        if (grab && grab.obj) {
          // move the grabbed screen along the camera plane at its depth
          const { gl, camera } = glRef.current || {};
          if (!gl || !camera) return;
          const rect = gl.domElement.getBoundingClientRect();
          const worldPerPixel = (2 * Math.tan((camera.fov * Math.PI) / 360) * grab.depth) / rect.height;
          const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
          const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
          const worldDelta = right
            .multiplyScalar(dx * worldPerPixel)
            .add(up.multiplyScalar(-dy * worldPerPixel));
          const q = stage.getWorldQuaternion(new THREE.Quaternion()).invert();
          const local = worldDelta.applyQuaternion(q).divideScalar(stage.scale.x || 1);
          const o = grab.obj;
          o.position.add(local);
          o.position.y = THREE.MathUtils.clamp(o.position.y, 0.12, 2.0);
          const radial = Math.hypot(o.position.x, o.position.z);
          if (radial > 2.4) {
            o.position.x *= 2.4 / radial;
            o.position.z *= 2.4 / radial;
          }
          if (o.userData.dragId === 'panel') {
            panelPosRef.current[sectionRef.current] = [o.position.x, o.position.y, o.position.z];
          }
        } else {
          stage.rotation.y += dx * 0.006;
          stage.rotation.x = Math.max(-0.3, Math.min(0.3, stage.rotation.x + dy * 0.002));
        }
      },
      onGrab: t === 'xr' ? undefined : (x, y) => findDragTarget(x, y),
      onPinch: (factor) => {
        const stage = stageRef.current;
        if (!stage) return;
        const s = Math.max(0.45, Math.min(1.7, stage.scale.x * factor));
        stage.scale.setScalar(s);
      },
      onPan: (dx, dy) => {
        const stage = stageRef.current;
        if (!stage) return;
        stage.position.x = Math.max(-1, Math.min(1, stage.position.x + dx * 0.0022));
        stage.position.y = Math.max(-0.8, Math.min(0.9, stage.position.y - dy * 0.0022));
      },
      onTap: t === 'xr' ? undefined : (x, y) => {
        const picked = pickAt(x, y);
        if (!picked && placingRef.current) placeAt(x, y);
      },
    });
    return detach;
  }, [phase, pickAt, placeAt, findDragTarget]);

  // ── camera/stage tiers start in tap-to-place mode ──
  useEffect(() => {
    if (phase === 'running' && tier && tier !== 'xr') setPlacing(true);
  }, [phase, tier]);

  // ── XR session lifecycle ──
  const startXRMode = useCallback(
    async (gl) => {
      const result = await startXR({
        gl,
        mode: 'immersive-ar',
        overlayRoot: containerRef.current,
        onSelect: () => {
          if (!stageRef.current) return;
          if (!placedRef.current) {
            const pose = getHitPose(sessionRef.current?.hitSource, gl);
            const stage = stageRef.current;
            if (pose) {
              stage.position.set(pose.position.x, pose.position.y, pose.position.z);
            } else {
              stage.position.set(0, 0, -1.2);
            }
            const dir = new THREE.Vector3();
            if (gl.xr.getCamera) {
              gl.xr.getCamera().getWorldDirection(dir);
            } else {
              dir.set(0, 0, -1);
            }
            stage.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
            placedRef.current = true;
            setPlaced(true);
          } else {
            pickCenter();
          }
        },
        onEnd: () => {
          sessionRef.current = null;
          if (tierRef.current === 'xr') {
            setNotice('The immersive session ended — continuing in camera/stage mode.');
            const fallback = report?.camera ? 'camera' : 'stage';
            setTier(fallback);
            if (fallback === 'camera') startCameraStream();
          }
          placedRef.current = false;
          setPlaced(false);
        },
      });
      if (!result.ok) {
        setNotice(MESSAGES[result.reason] || MESSAGES.unsupported);
        const fallback = report?.camera ? 'camera' : 'stage';
        setTier(fallback);
        if (fallback === 'camera') startCameraStream();
      } else {
        sessionRef.current = result;
        setPlaced(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [placed, pickCenter, report]
  );

  const startCameraStream = useCallback(async () => {
    const getMedia = getCameraAPI();
    if (!getMedia) {
      setNotice('No camera is available on this device — continuing in 3D stage mode.');
      setTier('stage');
      return;
    }
    try {
      const stream = await getMedia({ video: { facingMode: 'environment' }, audio: false });
      cameraStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setNotice('Camera permission was declined or the camera is busy — continuing in 3D stage mode.');
      setTier('stage');
    }
  }, []);

  const enter = useCallback(
    (choice) => {
      if (!report) return;
      setNotice('');
      setBusy(true);
      setBusyLabel('Preparing the 3D experience…');
      setSection('intro');
      setPlaced(false);
      let tierChoice = choice;
      if (choice === 'auto') {
        tierChoice = report.webxrAR ? 'xr' : report.camera ? 'camera' : 'stage';
      }
      setTier(tierChoice);
      setPhase('running');
      if (tierChoice === 'camera') {
        startCameraStream();
      }
      setBusy(false);
      setBusyLabel('');
    },
    [report, startCameraStream]
  );

  // kick off the XR session once the renderer exists
  useEffect(() => {
    if (phase === 'running' && tier === 'xr' && glCtx && !sessionRef.current) {
      startXRMode(glCtx.gl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tier, glCtx]);

  useEffect(() => {
    if (tier === 'camera' && phase === 'running' && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [tier, phase]);

  const handleCanvasReady = useCallback((ctx) => {
    glRef.current = ctx;
    setGlCtx(ctx);
  }, []);

  const exitToSite = () => {
    cleanup();
    sessionRef.current?.end?.();
  };

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      /* fullscreen unavailable */
    }
  };

  return (
    <>
      {phase === 'detecting' && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#03070a]">
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
          <div className="h-16 w-16 animate-spin rounded-full border-2 border-[#76e6ff]/20 border-t-[#76e6ff]" />
          <p className="mt-6 animate-pulse text-sm font-semibold tracking-[0.3em] text-[#76e6ff]">CHECKING DEVICE CAPABILITIES…</p>
        </div>
      )}
      {phase === 'gate' && (
        <ExperienceGate
          mode="ar"
          report={report}
          busy={busy}
          busyLabel={busyLabel}
          notice={notice}
          onEnter={enter}
        />
      )}

      {phase === 'running' && (
        <div ref={containerRef} className="fixed inset-0 z-40 bg-[#03070a]">
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover ${tier === 'camera' ? '' : 'hidden'}`}
            autoPlay
            playsInline
            muted
          />
          <div className="absolute inset-0">
            <SafeCanvas
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
              dpr={[1, 2]}
              camera={{ fov: 55, position: [0, 1.02, 1.78], near: 0.05, far: 40 }}
            >
              {tier === 'stage' && <color attach="background" args={['#03070a']} />}
              <ambientLight intensity={0.85} />
              <directionalLight position={[2.4, 3.2, 2.2]} intensity={0.75} />
              <group
                ref={stageRef}
                position={tier === 'xr' ? [0, -10, 0] : [0, -0.18, 0]}
              >
                <ArStage
                  section={section}
                  onAction={handleAction}
                  xrHitSource={tier === 'xr' ? sessionRef.current?.hitSource ?? null : null}
                  placed={placed}
                  contentPosition={panelPosRef.current[section]}
                />
              </group>
              <CameraLook />
              <CanvasBridge onReady={handleCanvasReady} />
            </SafeCanvas>
          </div>

          {/* ── neon mockup UI ── */}

          {/* top bar: VKJ/> logo · experience pill · close */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4"
          >
            <VkjLogo />
            <div className="flex items-center gap-2.5">
              <IconPill
                icon={Box}
                label={`AR Experience · ${tier === 'xr' ? 'WebXR' : tier === 'camera' ? 'Camera' : '3D Stage'}`}
                sub={tier === 'xr' && !placed ? 'Point at a surface and tap to place the portfolio' : 'Holographic overlay is live'}
                dot
              />
              <button
                type="button"
                onClick={() => handleAction({ type: 're-place' })}
                className="pointer-events-auto cursor-pointer rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] px-4 py-2 text-xs font-bold text-[#d6ffe2] backdrop-blur-xl transition duration-150 hover:-translate-y-0.5"
              >
                Re-place
              </button>
            </div>
            <Link
              href="/"
              onClick={exitToSite}
              aria-label="Exit to website"
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] text-[#22ff5e] backdrop-blur-xl shadow-[0_0_22px_rgba(34,255,94,0.35)] transition duration-150 hover:-translate-y-0.5"
            >
              <X className="h-5 w-5" strokeWidth={2.4} />
            </Link>
          </motion.div>

          {/* hero intro card + tech strip */}
          <motion.div
            initial={{ opacity: 0, x: -26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-4 top-[88px] w-[364px] max-w-[calc(100vw-2rem)]"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#22ff5e]/50 bg-[rgba(4,18,11,0.62)] p-4 pr-[138px] shadow-[0_0_30px_rgba(34,255,94,0.22)] backdrop-blur-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={publicAsset('bg/vkj2.jpg')}
                alt="Vidura Kavinda"
                className="absolute -right-2 top-0 h-full w-[136px] object-cover object-top opacity-90 [mask-image:linear-gradient(90deg,transparent,black_30%)]"
              />
              <p className="text-sm font-bold text-[#c9ffd6]">Hi, I&apos;m</p>
              <p className="text-2xl font-extrabold leading-tight text-white">
                <span className="text-[#22ff5e]">Vidura</span> Kavinda
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#c9ffd6]">Fullstack Developer &amp; DevOps</p>
              <p className="mt-2 border-l-2 border-[#22ff5e] pl-2 text-[11px] font-semibold leading-snug text-[#8dffab]">
                Turning Ideas into
                <br />
                Immersive Digital Experiences
              </p>
            </div>
            <div className="mt-2.5">
              <TechStrip />
            </div>
          </motion.div>

          {/* real-project carousel over the glowing emitter rings */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-[132px] flex flex-col items-center gap-1"
          >
            <ProjectMiniCarousel onSelect={() => setSection('projects')} />
            <RingStack />
          </motion.div>

          {/* bottom nav · gesture hints · notice */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-0 p-4"
          >
            <div className="flex flex-col items-center gap-2.5">
              <BottomNav active={section} onNav={setSection} />
              <ArHints onFullscreen={toggleFullscreen} />
            </div>
            {notice && (
              <p className="mx-auto mt-2 max-w-md rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-[11px] text-amber-200">
                {notice}
              </p>
            )}
          </motion.div>

          {/* tap-to-place hint (camera/stage tiers) */}
          {placing && tier !== 'xr' && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-none absolute inset-x-0 top-[42%] flex justify-center"
            >
              <div className="flex items-center gap-2.5 rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.72)] px-5 py-2.5 text-sm font-bold text-white backdrop-blur-xl shadow-[0_0_22px_rgba(34,255,94,0.35)]">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22ff5e] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#22ff5e]" />
                </span>
                Tap on your table to place the holograms
              </div>
            </motion.div>
          )}

          {/* placement / drag feedback toast */}
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-[22%] flex justify-center"
            >
              <div className="rounded-full border border-[#22ff5e]/45 bg-[rgba(4,18,11,0.72)] px-5 py-2 text-sm font-semibold text-[#e8fff0] backdrop-blur-xl">
                {toast}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </>
  );
}

/** Aims the camera at the stage (fallback tiers; harmless while in XR). */
function CameraLook() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.lookAt(0, 0.55, 0);
  }, [camera]);
  return null;
}
