'use client';

/**
 * Shared AR/VR entry gate — styled with the site's own div / CSS / JS
 * animation kit (grid-bg, floating particles, aurora blobs, orb-rotate,
 * sparkle, card-3d mouse tilt, framer-motion entrances), the same visual
 * language as the Contact and About pages. Shows what the device supports,
 * explains the camera permission BEFORE anything is requested, and offers
 * real entry buttons for every available tier. No permission is touched
 * until ENTER.
 */
import { useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Camera, Check, X, AlertTriangle, ArrowLeft, Scan, Glasses } from 'lucide-react';

const seeded = (seed) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const PARTICLE_COLORS = ['#22ff5e', '#4dff81', '#1a8f3c', '#0fb840', '#2dd4bf'];
const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${seeded(i + 1) * 100}%`,
  size: `${3 + seeded(i + 7) * 5}px`,
  color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
  duration: `${9 + seeded(i + 13) * 12}s`,
  delay: `${seeded(i + 21) * 10}s`,
}));

const EASE = [0.22, 1, 0.36, 1];
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

function Row({ ok, label, detail, index }) {
  return (
    <motion.li
      {...fadeUp(0.35 + index * 0.08)}
      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2.5"
    >
      <span className="flex items-center gap-2.5 text-sm text-gray-200">
        {ok ? (
          <Check className="h-4 w-4 text-emerald-400" strokeWidth={2.5} />
        ) : (
          <X className="h-4 w-4 text-rose-400" strokeWidth={2.5} />
        )}
        {label}
      </span>
      <span className={`text-xs font-semibold ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>{detail}</span>
    </motion.li>
  );
}

export default function ExperienceGate({ mode, report, busy, busyLabel, notice, onEnter }) {
  const isAR = mode === 'ar';
  const cardRef = useRef(null);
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

  // same JS mouse-tilt as the site's interactive cards
  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -5;
    const rotY = ((x - cx) / cx) * 5;
    el.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(12px)`;
    el.style.boxShadow = `${-rotY * 3}px ${rotX * 3}px 70px rgba(34,255,94,.16)`;
  };
  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    el.style.boxShadow = '';
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#04060f]">
      {/* ── site-style animated background: grid + particles + aurora ── */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            className="particle absolute bottom-0 rounded-full"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              background: p.color,
              boxShadow: `0 0 6px ${p.color}`,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="aurora1 absolute -left-32 top-10 h-96 w-96 rounded-full bg-emerald-500/25 blur-[130px]" />
        <div className="aurora2 absolute -right-32 top-40 h-96 w-96 rounded-full bg-teal-400/20 blur-[140px]" />
        <div className="aurora3 absolute bottom-20 left-1/3 h-80 w-80 rounded-full bg-green-500/20 blur-[120px]" />
        <div className="aurora1 absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-cyan-500/15 blur-[110px]" style={{ animationDelay: '-4s' }} />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-xl items-center px-5 py-16">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          initial={{ opacity: 0, y: 34, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="w-full rounded-3xl border border-emerald-400/20 bg-black/40 p-7 backdrop-blur-xl shadow-[0_24px_80px_rgba(34,255,94,0.12)] transition-transform duration-200"
        >
          {/* glowing icon with rotating orb + sparkle accents */}
          <motion.div
            {...fadeUp(0.05)}
            className="relative mx-auto flex h-20 w-20 items-center justify-center"
          >
            <div className="orb-rotate absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0_65%,#22ff5e_82%,transparent_100%)] opacity-50 blur-[2px]" />
            <div className="absolute inset-2 rounded-full border border-emerald-400/30 bg-emerald-400/10" />
            {isAR ? (
              <Scan className="relative h-9 w-9 text-emerald-300" strokeWidth={1.6} />
            ) : (
              <Glasses className="relative h-9 w-9 text-emerald-300" strokeWidth={1.6} />
            )}
            <span className="sparkle absolute -right-1 top-1 h-2 w-2 rounded-full bg-emerald-300" style={{ animationDuration: '2.6s' }} />
            <span className="sparkle absolute -left-2 bottom-2 h-1.5 w-1.5 rounded-full bg-teal-300" style={{ animationDuration: '3.4s', animationDelay: '0.8s' }} />
          </motion.div>

          <motion.p {...fadeUp(0.12)} className="mt-5 text-center text-xs font-bold uppercase tracking-[0.32em] text-emerald-400">
            {isAR ? 'Augmented Reality' : 'Virtual Reality'}
          </motion.p>
          <motion.h1
            {...fadeUp(0.18)}
            className="mt-2 bg-gradient-to-r from-emerald-300 via-green-400 to-teal-300 bg-clip-text text-center text-3xl font-extrabold text-transparent"
          >
            {isAR ? 'AR Portfolio Experience' : 'VR Developer Workspace'}
          </motion.h1>
          <motion.p {...fadeUp(0.24)} className="mt-3 text-center text-sm leading-6 text-gray-300">
            {isAR
              ? 'Place a holographic version of this portfolio in your space — projects, skills, testimonials and contact in real 3D.'
              : 'Step inside a futuristic developer workspace built from this portfolio — project screens, holographic panels and an interactive contact terminal.'}
          </motion.p>

          {report && (
            <ul className="mt-5 space-y-2">
              <Row index={0} ok={report.webgl} label="WebGL (3D graphics)" detail={report.webgl ? 'Ready' : 'Unavailable'} />
              <Row
                index={1}
                ok={isAR ? report.webxrAR : report.webxrVR}
                label={isAR ? 'WebXR AR (surface placement)' : 'WebXR VR (headset mode)'}
                detail={isAR ? (report.webxrAR ? 'Supported' : 'Not on this browser') : report.webxrVR ? 'Supported' : 'Not on this browser'}
              />
              {isAR && <Row index={2} ok={report.camera} label="Camera access" detail={report.camera ? 'Available' : 'Unavailable'} />}
              <Row index={3} ok={report.secure} label="Secure context (HTTPS)" detail={report.secure ? 'OK' : 'Required'} />
            </ul>
          )}

          {isAR && (
            <motion.p {...fadeUp(0.62)} className="mt-4 flex items-start gap-2 text-xs leading-5 text-gray-400">
              <Camera className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" strokeWidth={2} />
              Camera permission is requested only after you press ENTER. The video is processed on your device to overlay the
              3D scene — nothing is recorded or uploaded.
            </motion.p>
          )}

          {notice && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-5 text-amber-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              {notice}
            </motion.p>
          )}

          <motion.div {...fadeUp(0.7)} className="mt-6 space-y-2.5">
            <motion.button
              type="button"
              disabled={busy || !report?.webgl}
              onClick={() => onEnter('auto')}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full cursor-pointer rounded-full bg-[linear-gradient(180deg,#4dff81,#22ff5e)] px-6 py-3.5 text-sm font-extrabold tracking-wide text-[#03250f] shadow-[0_14px_30px_rgba(34,255,94,0.25)] transition disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? busyLabel || 'Preparing…' : primaryLabel}
            </motion.button>
            <p className="text-center text-xs text-gray-400">{modeHint}</p>
            {isAR && report?.camera && (
              <motion.button
                type="button"
                disabled={busy}
                onClick={() => onEnter('camera')}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full cursor-pointer rounded-full border border-[#22ff5e]/40 bg-[#22ff5e]/10 px-6 py-3 text-sm font-bold text-[#8dffab] transition disabled:opacity-60"
              >
                {report.webxrAR ? 'Use camera overlay instead' : 'Use the camera overlay'}
              </motion.button>
            )}
            {!isAR && (
              <motion.button
                type="button"
                disabled={busy}
                onClick={() => onEnter('walkthrough')}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full cursor-pointer rounded-full border border-[#22ff5e]/40 bg-[#22ff5e]/10 px-6 py-3 text-sm font-bold text-[#8dffab] transition disabled:opacity-60"
              >
                {report.webxrVR ? 'Start without a headset' : 'Start the 3D walkthrough'}
              </motion.button>
            )}
            <motion.div whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href={isAR ? '/vr' : '/ar'}
                className="block w-full rounded-full border border-white/15 bg-white/[.06] px-6 py-3 text-center text-sm font-bold text-gray-200 transition"
              >
                {isAR ? 'Switch to the VR Experience' : 'Switch to the AR Experience'}
              </Link>
            </motion.div>
          </motion.div>

          <motion.div {...fadeUp(0.8)}>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-emerald-300"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              Back to the normal website
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
