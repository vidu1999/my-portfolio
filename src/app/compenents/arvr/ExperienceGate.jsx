'use client';

/**
 * Shared AR/VR entry gate — built with the portfolio's REAL site style:
 * the home hero's bg.webp backdrop + .bg-grid, the Grechen Fuemen banner,
 * the hero's glass .panel recipe with the animated ElectricPanelBorder,
 * window-style headers, filter-chip capability rows, the stat chips, the
 * "Selected Project" bar, the cyan gradient buttons and the bottom hint
 * bar — the same div / CSS / JS animation language as Portfolio3D.jsx.
 * Shows what the device supports, explains the camera permission BEFORE
 * anything is requested, and offers real entry buttons for every tier.
 */
import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Camera, Check, X, AlertTriangle, ArrowLeft, Scan, Glasses } from 'lucide-react';
import bg from '/public/bg/bg.webp';
import { PANEL_CSS, ElectricPanelBorder } from './panelKit';

const EASE = [0.22, 1, 0.36, 1];
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

/* ── the hero's verbatim component recipes ── */
const PANEL_GLS =
  'panel relative overflow-hidden rounded-[28px] border border-white/20 bg-[linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.08)_12%,rgba(255,255,255,.05)_18%,rgba(8,14,28,.42)_100%),linear-gradient(145deg,rgba(118,230,255,.10),rgba(95,135,255,.06))] p-4 shadow-[0_0_0_1px_rgba(255,255,255,.08)_inset,0_12px_30px_rgba(0,0,0,.24),0_0_40px_rgba(118,230,255,.08),0_28px_50px_rgba(5,12,28,.45)] [backdrop-filter:blur(18px)] [-webkit-backdrop-filter:blur(18px)]';
const PRIMARY_BTN =
  'cursor-pointer rounded-full bg-[linear-gradient(180deg,#9beeff,#6ccfff)] px-4 py-2.5 text-sm font-extrabold text-[#173050] shadow-[0_12px_20px_rgba(118,230,255,.18)] transition duration-150 hover:-translate-y-0.5';
const SECONDARY_BTN =
  'cursor-pointer rounded-full border border-white/15 bg-white/[.08] px-3.5 py-[9px] text-xs font-bold text-[#eff7ff] transition duration-150 hover:-translate-y-0.5';

function StatChip({ num, label }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[.06] px-1.5 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,.08)]">
      <strong className="mb-1 block text-[18px] leading-none">{num}</strong>
      <span className="text-[11px] font-bold text-[#9fb3d6]">{label}</span>
    </div>
  );
}

function CapabilityChip({ ok, label, detail }) {
  return (
    <span
      className={
        'cursor-default rounded-full border px-3 py-[7px] text-[11px] font-bold tracking-[.01em] transition duration-150 ' +
        (ok
          ? 'border-transparent bg-[linear-gradient(180deg,rgba(255,255,255,.9),rgba(227,241,255,.85))] text-[#223052] shadow-[0_8px_18px_rgba(255,255,255,.16)]'
          : 'border-white/15 bg-white/[.07] text-[#d4e3ff]')
      }
    >
      {ok ? <Check className="mr-1 inline h-3 w-3 align-[-1px]" strokeWidth={3} /> : <X className="mr-1 inline h-3 w-3 align-[-1px]" strokeWidth={3} />}
      {label}
      {detail ? <span className="ml-1 opacity-80">· {detail}</span> : null}
    </span>
  );
}

export default function ExperienceGate({ mode, report, busy, busyLabel, notice, onEnter }) {
  const isAR = mode === 'ar';
  const sceneRef = useRef(null);
  const primary = isAR
    ? report.webxrAR
      ? 'xr'
      : report.camera
        ? 'camera'
        : 'stage'
    : report.webxrVR
      ? 'xr'
      : 'walkthrough';

  const primaryLabel = isAR ? 'ENTER AR EXPERIENCE' : 'ENTER VR EXPERIENCE';
  const modeHint = {
    xr: isAR ? 'This device supports WebXR surface placement.' : 'This device supports headset VR.',
    camera: 'On this device, the camera overlay mode will be used.',
    stage: 'On this device, the 3D stage mode will be used (no camera needed).',
    walkthrough: 'On this device, the interactive 3D walkthrough will be used.',
  }[primary];

  /* the hero's JS 3D tilt — moves the panels like the home scene */
  const handleMove = (e) => {
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    el.style.transform = `perspective(1800px) rotateX(${((y - cy) / cy) * -3}deg) rotateY(${((x - cx) / cx) * 4}deg)`;
  };
  const handleLeave = () => {
    const el = sceneRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1800px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto text-[#f5fbff]">
      <style dangerouslySetInnerHTML={{ __html: PANEL_CSS }} />

      {/* ── the home hero's real backdrop: bg.webp + .bg-grid ── */}
      <Image
        src={bg}
        alt=""
        aria-hidden="true"
        priority
        sizes="100vw"
        className="fixed inset-0 h-full w-full object-cover object-center opacity-25"
      />
      <div className="bg-grid" />

      <div className="relative mx-auto flex min-h-full w-full max-w-[1060px] flex-col items-center justify-center px-4 py-10">
        {/* the hero's Grechen banner */}
        <motion.p
          {...fadeUp(0.02)}
          className="pointer-events-none mb-4 text-center font-grechen text-2xl text-[#76e6ff] [text-shadow:0_0_18px_rgba(118,230,255,.35)]"
        >
          AR / VR EXPERIENCE
        </motion.p>

        <div
          ref={sceneRef}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className="w-full transition-transform duration-200 ease-out"
        >
          <div className="grid grid-cols-[280px_minmax(0,1fr)] gap-4 max-[1080px]:grid-cols-1">
            {/* ── left: profile-style panel (like the hero's left card) ── */}
            <motion.aside
              {...fadeUp(0.08)}
              className={PANEL_GLS + ' p-4'}
            >
              <ElectricPanelBorder active />
              <div className="avatar-box relative mb-3 flex h-[150px] items-center justify-center overflow-hidden rounded-[22px] border border-white/25 bg-[radial-gradient(160px_120px_at_50%_15%,rgba(255,255,255,.5),transparent_45%),linear-gradient(180deg,rgba(150,195,255,.45),rgba(58,92,138,.35)_35%,rgba(24,39,73,.8)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.4),inset_0_-16px_24px_rgba(0,0,0,.28)]">
                <div className="absolute inset-0 opacity-60 [background:radial-gradient(closest-side,rgba(118,230,255,.35),transparent_70%)]" />
                {isAR ? (
                  <Scan className="relative h-14 w-14 text-[#76e6ff] [filter:drop-shadow(0_0_14px_rgba(118,230,255,.8))]" strokeWidth={1.4} />
                ) : (
                  <Glasses className="relative h-14 w-14 text-[#76e6ff] [filter:drop-shadow(0_0_14px_rgba(118,230,255,.8))]" strokeWidth={1.4} />
                )}
              </div>

              <p className="mb-1 text-[13px] font-bold uppercase tracking-[.12em] text-[#9fb3d6]">
                {isAR ? 'Augmented Reality' : 'Virtual Reality'}
              </p>
              <h1 className="mb-1 text-[26px] font-extrabold leading-none tracking-[-.03em]">
                {isAR ? 'AR Portfolio Experience' : 'VR Developer Workspace'}
              </h1>
              <p className="text-xs leading-[1.4] text-[#9fb3d6]">
                {isAR
                  ? 'Place a holographic version of this portfolio in your space — projects, skills, testimonials and contact in real 3D.'
                  : 'Step inside a futuristic developer workspace built from this portfolio — project screens, holographic panels and an interactive contact terminal.'}
              </p>

              <div className="my-3 grid grid-cols-3 gap-2">
                {isAR ? (
                  <>
                    <StatChip num="3" label="AR Tiers" />
                    <StatChip num="3" label="Modes" />
                    <StatChip num="0" label="Data Uploads" />
                  </>
                ) : (
                  <>
                    <StatChip num="2" label="VR Tiers" />
                    <StatChip num="2" label="Modes" />
                    <StatChip num="0" label="Data Uploads" />
                  </>
                )}
              </div>

              <div className="grid gap-2.5">
                <motion.button
                  type="button"
                  disabled={busy || !report?.webgl}
                  onClick={() => onEnter('auto')}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={PRIMARY_BTN + ' px-4 py-3 text-center disabled:cursor-wait disabled:opacity-60'}
                >
                  {busy ? busyLabel || 'Preparing…' : primaryLabel}
                </motion.button>
                {isAR && report?.camera && (
                  <motion.button
                    type="button"
                    disabled={busy}
                    onClick={() => onEnter('camera')}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={SECONDARY_BTN + ' text-center disabled:opacity-60'}
                  >
                    {report.webxrAR ? 'Use camera overlay instead' : 'Use the camera overlay'}
                  </motion.button>
                )}
                {!isAR && (
                  <motion.button
                    type="button"
                    disabled={busy}
                    onClick={() => onEnter('walkthrough')}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={SECONDARY_BTN + ' text-center disabled:opacity-60'}
                  >
                    {report.webxrVR ? 'Start without a headset' : 'Start the 3D walkthrough'}
                  </motion.button>
                )}
                <p className="text-center text-[11px] font-bold text-[#9fb3d6]">{modeHint}</p>
              </div>

              <Link
                href="/"
                className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#9fb3d6] transition duration-150 hover:text-[#76e6ff]"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
                Back to the normal website
              </Link>
            </motion.aside>

            {/* ── right: the "My Portfolio" window-style panel ── */}
            <motion.main {...fadeUp(0.16)} className={PANEL_GLS + ' flex flex-col p-4'}>
              <ElectricPanelBorder active />
              <div className="mb-2.5 flex items-center justify-between gap-3 max-[760px]:flex-col max-[760px]:items-start">
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#eff8ff]">
                  <span className="grid grid-cols-2 gap-1">
                    <i className="block h-2 w-2 rounded-[2px] bg-[#ff7b8a]" />
                    <i className="block h-2 w-2 rounded-[2px] bg-[#ffd66b]" />
                    <i className="block h-2 w-2 rounded-[2px] bg-[#70f0d1]" />
                    <i className="block h-2 w-2 rounded-[2px] bg-[#73afff]" />
                  </span>
                  <span>Device Check</span>
                </div>
                <Link
                  href={isAR ? '/vr' : '/ar'}
                  className={SECONDARY_BTN}
                >
                  {isAR ? 'Switch to the VR Experience' : 'Switch to the AR Experience'}
                </Link>
              </div>

              {report && (
                <div className="mb-3.5 flex flex-wrap gap-2">
                  <CapabilityChip ok={report.webgl} label="WebGL (3D graphics)" detail={report.webgl ? 'Ready' : 'Unavailable'} />
                  <CapabilityChip
                    ok={isAR ? report.webxrAR : report.webxrVR}
                    label={isAR ? 'WebXR AR (surface placement)' : 'WebXR VR (headset mode)'}
                    detail={(isAR ? report.webxrAR : report.webxrVR) ? 'Supported' : 'Not on this browser'}
                  />
                  {isAR && <CapabilityChip ok={report.camera} label="Camera access" detail={report.camera ? 'Available' : 'Unavailable'} />}
                  <CapabilityChip ok={report.secure} label="Secure context (HTTPS)" detail={report.secure ? 'OK' : 'Required'} />
                </div>
              )}

              {/* the hero's "Selected Project" bar style */}
              <div className="mt-3.5 rounded-[18px] border border-white/20 bg-white/[.14] px-3.5 py-3">
                <div className="mb-[3px] text-[11px] font-extrabold uppercase tracking-[.12em] text-[#76e6ff]">
                  {isAR ? 'Privacy' : 'Walkthrough'}
                </div>
                {isAR ? (
                  <p className="flex items-start gap-2 text-xs leading-[1.45] text-[#dfeeff]">
                    <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#76e6ff]" strokeWidth={2} />
                    <span>
                      Camera permission is requested only after you press ENTER. The video is processed on your device to
                      overlay the 3D scene — nothing is recorded or uploaded.
                    </span>
                  </p>
                ) : (
                  <p className="text-xs leading-[1.45] text-[#dfeeff]">
                    No headset needed for the walkthrough — the same workspace runs in your browser with mouse, touch or
                    WASD controls. Nothing is recorded or uploaded.
                  </p>
                )}
              </div>

              {notice && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-start gap-2 rounded-[18px] border border-amber-400/30 bg-amber-400/10 px-3.5 py-3 text-xs leading-[1.45] text-amber-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
                  {notice}
                </motion.p>
              )}

              <div className="mt-auto grid grid-cols-3 gap-3 max-[760px]:grid-cols-1">
                {(isAR
                  ? [
                      ['Immersive AR', 'WebXR surface placement with hit-test, on supported phones and headsets.'],
                      ['Camera Overlay', 'The real camera feed with the holograms composited on top in the browser.'],
                      ['3D Stage', 'The full holographic scene on a dark stage — works everywhere WebGL runs.'],
                    ]
                  : [
                      ['Headset VR', 'Immersive WebXR with controller ray-wands and waypoint teleport.'],
                      ['Walkthrough', 'Free-look walkthrough with mouse, touch and WASD — no headset needed.'],
                      ['Real Content', 'The 13 projects, skills and contact panels, rendered as holograms.'],
                    ]
                ).map(([title, note]) => (
                  <article
                    key={title}
                    className="min-w-0 rounded-[20px] border border-white/15 bg-white/[.14] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,.12)] transition duration-200 hover:-translate-y-[5px] hover:border-[rgba(118,230,255,.36)] hover:shadow-[0_16px_24px_rgba(0,0,0,.25),0_0_18px_rgba(118,230,255,.12)]"
                  >
                    <h2 className="mb-1 text-xs font-extrabold text-[#eff8ff]">{title}</h2>
                    <p className="text-[11px] leading-[1.45] text-[#9fb3d6]">{note}</p>
                  </article>
                ))}
              </div>
            </motion.main>
          </div>
        </div>

        {/* the hero's bottom hint bar */}
        <motion.div
          {...fadeUp(0.24)}
          className="pointer-events-none mt-4 text-center text-xs uppercase tracking-[.12em] text-[rgba(230,244,255,.72)] [text-shadow:0_0_12px_rgba(118,230,255,.12)]"
        >
          Move mouse for <b className="text-[#76e6ff]">3D tilt</b> • Press enter to begin
        </motion.div>
      </div>
    </div>
  );
}
