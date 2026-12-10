'use client';

/**
 * AR experience orchestrator. Three tiers, chosen by capability and by the
 * visitor:
 *   1. WebXR immersive-ar with hit-test surface placement (+ dom-overlay UI)
 *   2. Camera passthrough with the real 3D stage overlay (iOS & Android)
 *   3. Plain 3D stage on the site background (no camera / denied / desktop)
 * Interactions: tap to select, drag to rotate, pinch to scale, two-finger
 * drag to move, section navigation, re-place, exit to the normal website.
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
import { SECTIONS } from './scene/panels';
import ExperienceGate from './ExperienceGate';
import { publicAsset } from '@/app/lib/publicAsset';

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
  const [glCtx, setGlCtx] = useState(null);

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const glRef = useRef(null);
  const sessionRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const tierRef = useRef(null);
  const placedRef = useRef(false);
  tierRef.current = tier;
  placedRef.current = placed;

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
      setPlaced(false);
    }
  }, []);

  // ── tap picking (camera/stage tiers + xr overlay taps) ──
  const pickAt = useCallback(
    (clientX, clientY) => {
      const { gl, camera } = glRef.current || {};
      const root = stageRef.current;
      if (!gl || !camera || !root) return;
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
            return;
          }
          o = o.parent;
        }
      }
    },
    []
  );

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

  // ── gestures (rotate / pinch scale / pan / tap) ──
  useEffect(() => {
    if (phase !== 'running' || !containerRef.current) return undefined;
    const t = tierRef.current;
    const stage = stageRef.current;
    const detach = attachGestures(containerRef.current, {
      onDrag: t === 'xr' ? undefined : (dx, dy) => {
        if (!stage) return;
        stage.rotation.y += dx * 0.006;
        stage.rotation.x = Math.max(-0.3, Math.min(0.3, stage.rotation.x + dy * 0.002));
      },
      onPinch: (factor) => {
        if (!stage) return;
        const s = Math.max(0.45, Math.min(1.7, stage.scale.x * factor));
        stage.scale.setScalar(s);
      },
      onPan: (dx, dy) => {
        if (!stage) return;
        stage.position.x = Math.max(-1, Math.min(1, stage.position.x + dx * 0.0022));
        stage.position.y = Math.max(-0.8, Math.min(0.9, stage.position.y - dy * 0.0022));
      },
      onTap: t === 'xr' ? undefined : (x, y) => pickAt(x, y),
    });
    return detach;
  }, [phase, pickAt]);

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

  return (
    <>
      {phase === 'detecting' && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#0a1022]">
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
        <div ref={containerRef} className="fixed inset-0 z-40 bg-[#0a1022]">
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
              {tier === 'stage' && <color attach="background" args={['#0a1022']} />}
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
                />
              </group>
              <CameraLook />
              <CanvasBridge onReady={handleCanvasReady} />
            </SafeCanvas>
          </div>

          {/* top bar */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4"
          >
            <div className="pointer-events-auto rounded-[18px] border border-[rgba(118,230,255,.24)] bg-[rgba(8,16,34,.7)] px-3.5 py-2.5 shadow-[0_16px_28px_rgba(0,0,0,.28),0_0_20px_rgba(118,230,255,.10)] backdrop-blur-[14px]">
              <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[#76e6ff]">
                AR Experience · {tier === 'xr' ? 'WebXR' : tier === 'camera' ? 'Camera' : '3D Stage'}
              </p>
              <p className="mt-0.5 text-xs text-[#9fb3d6]">
                {tier === 'xr' && !placed
                  ? 'Point at a surface and tap to place the portfolio'
                  : 'Tap panels · drag to rotate · pinch to scale'}
              </p>
            </div>
            <div className="pointer-events-auto flex items-center gap-2">
              {tier === 'xr' && (
                <button
                  type="button"
                  onClick={() => setPlaced(false)}
                  className="cursor-pointer rounded-full border border-white/15 bg-white/[.08] px-3.5 py-[9px] text-xs font-bold text-[#eff7ff] backdrop-blur-xl transition duration-150 hover:-translate-y-0.5"
                >
                  Re-place
                </button>
              )}
              <Link
                href="/"
                onClick={exitToSite}
                className="rounded-full bg-[linear-gradient(180deg,#9beeff,#6ccfff)] px-4 py-2.5 text-sm font-extrabold text-[#173050] shadow-[0_12px_20px_rgba(118,230,255,.18)] transition duration-150 hover:-translate-y-0.5"
              >
                Exit to website
              </Link>
            </div>
          </motion.div>

          {/* bottom section chips */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-0 p-4"
          >
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={`cursor-pointer rounded-full border px-3 py-[7px] text-[11px] font-bold tracking-[.01em] backdrop-blur-xl transition duration-150 hover:-translate-y-0.5 ${
                    section === s.id
                      ? 'border-transparent bg-[linear-gradient(180deg,rgba(255,255,255,.9),rgba(227,241,255,.85))] text-[#223052] shadow-[0_8px_18px_rgba(255,255,255,.16)]'
                      : 'border-white/15 bg-white/[.07] text-[#d4e3ff]'
                  }`}
                >
                  {s.glyph} {s.label}
                </button>
              ))}
            </div>
            {notice && (
              <p className="mx-auto mt-2 max-w-md rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-center text-[11px] text-amber-200">
                {notice}
              </p>
            )}
          </motion.div>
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
