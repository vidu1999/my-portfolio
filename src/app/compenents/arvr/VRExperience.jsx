'use client';

/**
 * VR experience orchestrator. Two tiers:
 *   1. WebXR immersive-vr — the workspace with controller ray-wands
 *   2. Interactive 3D walkthrough — same workspace, drag-look + WASD +
 *      station navigation (phones, desktops, no headset required)
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { motion } from 'framer-motion';
import Link from 'next/link';
import SafeCanvas from '../SafeCanvas';
import { capabilityReport } from './capability';
import { publicAsset } from '@/app/lib/publicAsset';
import { startXR } from './xrSession';
import { attachGestures, WalkRig } from './controls';
import VrWorkspace from './scene/VrWorkspace';
import ExperienceGate from './ExperienceGate';
import {
  VkjLogo,
  IconPill,
  SideMenu,
  NameCard,
  MyProjectsCard,
  CvBanner,
  VrHintBar,
  RoundButton,
  useAmbientSound,
} from './NeonUi';
import { Glasses, Volume2, VolumeX, LogOut } from 'lucide-react';

const STATIONS = {
  screen: { label: 'Project Screen', cam: [0, 1.42, 1.05], look: [0, 1.55, -1.71] },
  about: { label: 'About Panel', cam: [-0.72, 1.42, 1.35], look: [-1.62, 1.5, -0.55] },
  skills: { label: 'Skills Panel', cam: [0.72, 1.42, 1.35], look: [1.62, 1.5, -0.55] },
  overview: { label: 'Overview', cam: [0, 1.75, 3.3], look: [0, 1.15, -1.1] },
  testimonials: { label: 'Testimonials', cam: [1.15, 1.35, 1.55], look: [1.95, 1.15, 0.55] },
  gallery: { label: 'Projects Gallery', cam: [0.85, 1.68, 0], look: [-3.55, 1.55, 0] },
  aboutpage: { label: 'About Page', cam: [1.35, 1.55, 0], look: [3.55, 1.7, 0] },
  contactpage: { label: 'Contact Page', cam: [0, 1.45, 2.35], look: [0, 1.55, 4.15] },
};

const MESSAGES = {
  permission: 'The VR session was declined — continuing in the 3D walkthrough.',
  unsupported: 'WebXR VR is not available here — continuing in the 3D walkthrough.',
  render: 'The immersive session could not start here — continuing in the 3D walkthrough.',
  insecure: 'A secure (HTTPS) connection is required for headset VR.',
};

function CameraBridge({ onReady }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    onReady && onReady({ gl, camera });
  }, [gl, camera, onReady]);
  return null;
}

/** Walkthrough rig owner (fallback tier). */
function RigOwner({ rigRef }) {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const rig = new WalkRig(camera);
    camera.position.set(...STATIONS.overview.cam);
    rig.moveTo(new THREE.Vector3(...STATIONS.screen.cam), new THREE.Vector3(...STATIONS.screen.look), 1.2);
    rigRef.current = rig;
    return () => {
      rigRef.current = null;
      rig.dispose();
    };
  }, [camera, rigRef]);
  return null;
}

/** Per-frame rig update (walkthrough) and XR waypoint locomotion. */
function Ticker({ rigRef, locomotionRef }) {
  useFrame((_, dt) => {
    if (rigRef.current) rigRef.current.update(Math.min(dt, 0.1));
    const loc = locomotionRef.current;
    if (loc && loc.target) {
      const { group, target } = loc;
      group.position.lerp(target, Math.min(1, dt * 3.2));
      if (group.position.distanceTo(target) < 0.02) loc.target = null;
    }
  });
  return null;
}

export default function VRExperience() {
  const [report, setReport] = useState(null);
  const [phase, setPhase] = useState('detecting'); // detecting | gate | running
  const [tier, setTier] = useState(null); // xr | walkthrough
  const [busy, setBusy] = useState(false);
  const sound = useAmbientSound();
  const [notice, setNotice] = useState('');
  const [section, setSection] = useState('screen');
  const [activeStation, setActiveStation] = useState('screen');
  const [glCtx, setGlCtx] = useState(null);

  const containerRef = useRef(null);
  const glRef = useRef(null);
  const rigRef = useRef(null);
  const sessionRef = useRef(null);
  const workspaceRef = useRef(null);
  const locomotionRef = useRef({ group: null, target: null });
  const tierRef = useRef(null);
  tierRef.current = tier;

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

  const gotoStation = useCallback((id) => {
    const st = STATIONS[id];
    if (!st) return;
    setSection(id === 'overview' ? 'screen' : id);
    setActiveStation(id);
    if (tierRef.current === 'walkthrough' && rigRef.current) {
      rigRef.current.moveTo(new THREE.Vector3(...st.cam), new THREE.Vector3(...st.look), 1.1);
    } else if (tierRef.current === 'xr') {
      // teleport the workspace so the station lands in front of the viewer
      const { camera, gl } = glRef.current || {};
      const group = workspaceRef.current;
      if (!camera || !group) return;
      const head = new THREE.Vector3();
      camera.getWorldPosition(head);
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      dir.y = 0;
      dir.normalize();
      const aim = head.clone().addScaledVector(dir, 1.6);
      const waypointLocal = new THREE.Vector3(0, 0, 0.55);
      if (id === 'about') waypointLocal.set(-1.15, 0, 0.35);
      if (id === 'skills') waypointLocal.set(1.15, 0, 0.35);
      const target = aim.sub(waypointLocal);
      target.y = group.position.y;
      locomotionRef.current = { group, target };
    }
  }, []);

  const handleAction = useCallback(
    (action) => {
      if (!action || action.type === 'noop') return;
      if (action.type === 'url') {
        window.open(action.url, '_blank', 'noopener');
      } else if (action.type === 'cv') {
        window.open(publicAsset('resume.pdf'), '_blank', 'noopener');
      } else if (action.type === 'goto') {
        gotoStation(action.id);
      } else if (action.type === 'section') {
        gotoStation(action.id);
      }
    },
    [gotoStation]
  );

  // tap picking for the walkthrough tier
  const pickAt = useCallback((clientX, clientY) => {
    const { gl, camera } = glRef.current || {};
    const root = workspaceRef.current;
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
  }, []);

  useEffect(() => {
    if (phase !== 'running' || !containerRef.current || tierRef.current === 'xr') return undefined;
    return attachGestures(containerRef.current, {
      onDrag: (dx, dy) => rigRef.current && rigRef.current.drag(dx, dy),
      onTap: (x, y) => pickAt(x, y),
    });
  }, [phase, pickAt]);

  const startXRMode = useCallback(async (gl) => {
    const result = await startXR({
      gl,
      mode: 'immersive-vr',
      onSelect: () => {
        /* controller select is handled by VrWorkspace's XRControllers */
      },
      onEnd: () => {
        sessionRef.current = null;
        if (tierRef.current === 'xr') {
          setNotice('The headset session ended — continuing in the 3D walkthrough.');
          setTier('walkthrough');
        }
      },
    });
    if (!result.ok) {
      setNotice(MESSAGES[result.reason] || MESSAGES.unsupported);
      setTier('walkthrough');
    } else {
      sessionRef.current = result;
    }
  }, []);

  const enter = useCallback(
    (choice) => {
      if (!report) return;
      setNotice('');
      setBusy(true);
      let tierChoice = choice;
      if (choice === 'auto') tierChoice = report.webxrVR ? 'xr' : 'walkthrough';
      setTier(tierChoice);
      setPhase('running');
      setSection('screen');
      setBusy(false);
      if (tierChoice === 'walkthrough' && rigRef.current) {
        const st = STATIONS.screen;
        rigRef.current.moveTo(new THREE.Vector3(...st.cam), new THREE.Vector3(...st.look), 1.2);
      }
    },
    [report]
  );

  useEffect(() => {
    if (phase === 'running' && tier === 'xr' && glCtx && !sessionRef.current) {
      startXRMode(glCtx.gl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tier, glCtx]);

  const handleCanvasReady = useCallback((ctx) => {
    glRef.current = ctx;
    setGlCtx(ctx);
    locomotionRef.current.group = workspaceRef.current;
  }, []);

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
          mode="vr"
          report={report}
          busy={busy}
          notice={notice}
          onEnter={enter}
        />
      )}

      {phase === 'running' && (
        <div ref={containerRef} className="fixed inset-0 z-40 bg-[#03070a]">
          <div className="absolute inset-0">
            <SafeCanvas
              gl={{ antialias: true, powerPreference: 'high-performance' }}
              dpr={[1, 2]}
              camera={{ fov: 62, position: [0, 1.42, 1.05], near: 0.05, far: 60 }}
            >
              <color attach="background" args={['#03070a']} />
              <fog attach="fog" args={['#03070a', 6, 16]} />
              <group ref={workspaceRef}>
                <VrWorkspace section={section} onAction={handleAction} xr={tier === 'xr'} />
              </group>
              {tier === 'walkthrough' && <RigOwner rigRef={rigRef} />}
              <Ticker rigRef={rigRef} locomotionRef={locomotionRef} />
              <CameraBridge onReady={handleCanvasReady} />
            </SafeCanvas>
          </div>

          {/* ── neon mockup UI ── */}

          {/* top bar: logo · VR pill · sound · exit */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4"
          >
            <VkjLogo />
            <IconPill
              icon={Glasses}
              label="VR Experience"
              sub={`${tier === 'xr' ? 'WebXR Headset' : '3D Walkthrough'} • Explore My Portfolio in 3D`}
              dot
            />
            <div className="flex items-center gap-2.5">
              <RoundButton label={sound.on ? 'Mute ambience' : 'Play ambience'} onClick={sound.toggle}>
                {sound.on ? <Volume2 className="h-5 w-5" strokeWidth={2.2} /> : <VolumeX className="h-5 w-5" strokeWidth={2.2} />}
              </RoundButton>
              <Link
                href="/"
                aria-label="Exit to website"
                className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] text-[#22ff5e] backdrop-blur-xl shadow-[0_0_22px_rgba(34,255,94,0.35)] transition duration-150 hover:-translate-y-0.5"
              >
                <LogOut className="h-5 w-5" strokeWidth={2.2} />
              </Link>
            </div>
          </motion.div>

          {/* left: side menu + name card (tap → About page zone) */}
          <motion.div
            initial={{ opacity: 0, x: -26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute left-4 top-[92px] flex flex-col gap-3"
          >
            <SideMenu active={activeStation} onNav={gotoStation} />
            <NameCard onOpenAbout={() => gotoStation('aboutpage')} />
          </motion.div>

          {/* right: My Projects card (View All → gallery) */}
          <motion.div
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute right-4 top-[92px]"
          >
            <MyProjectsCard onViewAll={() => gotoStation('gallery')} onSelect={() => gotoStation('gallery')} />
          </motion.div>

          {/* bottom center: CV banner */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-[84px] flex justify-center"
          >
            <CvBanner onDownload={() => handleAction({ type: 'cv' })} />
          </motion.div>

          {/* hint bar + exit + notice */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-0 p-4"
          >
            <VrHintBar
              onExit={() => {
                try {
                  sessionRef.current?.end?.();
                } catch {
                  /* session may already be gone */
                }
                sessionRef.current = null;
              }}
            />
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
