'use client';

/**
 * Shared AR/VR entry gate: shows what the device supports, explains the
 * camera permission BEFORE anything is requested, and offers real entry
 * buttons for every available tier. No permission is touched until ENTER.
 */
import Link from 'next/link';
import { Camera, Glasses, Check, X, AlertTriangle, ArrowLeft, Scan } from 'lucide-react';

function Row({ ok, label, detail }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2.5">
      <span className="flex items-center gap-2.5 text-sm text-gray-200">
        {ok ? (
          <Check className="h-4 w-4 text-emerald-400" strokeWidth={2.5} />
        ) : (
          <X className="h-4 w-4 text-rose-400" strokeWidth={2.5} />
        )}
        {label}
      </span>
      <span className={`text-xs font-semibold ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>{detail}</span>
    </li>
  );
}

export default function ExperienceGate({ mode, report, busy, busyLabel, notice, onEnter }) {
  const isAR = mode === 'ar';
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

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[radial-gradient(120%_120%_at_50%_0%,#07130c_0%,#03070a_55%,#010403_100%)]">
      <div className="mx-auto flex min-h-full w-full max-w-xl items-center px-5 py-16">
        <div className="w-full rounded-3xl border border-white/10 bg-white/[.055] p-7 backdrop-blur-xl shadow-[0_24px_80px_rgba(34,255,94,0.08)]">
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-emerald-400">
            {isAR ? 'Augmented Reality' : 'Virtual Reality'}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-white">
            {isAR ? 'AR Portfolio Experience' : 'VR Developer Workspace'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-300">
            {isAR
              ? 'Place a holographic version of this portfolio in your space — projects, skills, testimonials and contact in real 3D.'
              : 'Step inside a futuristic developer workspace built from this portfolio — project screens, holographic panels and an interactive contact terminal.'}
          </p>

          {report && (
            <ul className="mt-5 space-y-2">
              <Row ok={report.webgl} label="WebGL (3D graphics)" detail={report.webgl ? 'Ready' : 'Unavailable'} />
              <Row
                ok={isAR ? report.webxrAR : report.webxrVR}
                label={isAR ? 'WebXR AR (surface placement)' : 'WebXR VR (headset mode)'}
                detail={isAR ? (report.webxrAR ? 'Supported' : 'Not on this browser') : report.webxrVR ? 'Supported' : 'Not on this browser'}
              />
              {isAR && <Row ok={report.camera} label="Camera access" detail={report.camera ? 'Available' : 'Unavailable'} />}
              <Row ok={report.secure} label="Secure context (HTTPS)" detail={report.secure ? 'OK' : 'Required'} />
            </ul>
          )}

          {isAR && (
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-gray-400">
              <Camera className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" strokeWidth={2} />
              Camera permission is requested only after you press ENTER. The video is processed on your device to overlay the
              3D scene — nothing is recorded or uploaded.
            </p>
          )}

          {notice && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs leading-5 text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              {notice}
            </p>
          )}

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              disabled={busy || !report?.webgl}
              onClick={() => onEnter('auto')}
              className="w-full cursor-pointer rounded-full bg-[linear-gradient(180deg,#4dff81,#22ff5e)] px-6 py-3.5 text-sm font-extrabold tracking-wide text-[#03250f] shadow-[0_14px_30px_rgba(34,255,94,0.25)] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? busyLabel || 'Preparing…' : primaryLabel}
            </button>
            <p className="text-center text-xs text-gray-400">{modeHint}</p>
            {isAR && report?.camera && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onEnter('camera')}
                className="w-full cursor-pointer rounded-full border border-[#22ff5e]/40 bg-[#22ff5e]/10 px-6 py-3 text-sm font-bold text-[#8dffab] transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {report.webxrAR ? 'Use camera overlay instead' : 'Use the camera overlay'}
              </button>
            )}
            {!isAR && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onEnter('walkthrough')}
                className="w-full cursor-pointer rounded-full border border-[#22ff5e]/40 bg-[#22ff5e]/10 px-6 py-3 text-sm font-bold text-[#8dffab] transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {report.webxrVR ? 'Start without a headset' : 'Start the 3D walkthrough'}
              </button>
            )}
            <Link
              href={isAR ? '/vr' : '/ar'}
              className="block w-full rounded-full border border-white/15 bg-white/[.06] px-6 py-3 text-center text-sm font-bold text-gray-200 transition hover:-translate-y-0.5"
            >
              {isAR ? 'Switch to the VR Experience' : 'Switch to the AR Experience'}
            </Link>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-emerald-300"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            Back to the normal website
          </Link>
        </div>
      </div>
    </div>
  );
}
