'use client';

/**
 * Neon-green holographic UI kit matching the user's AR/VR design mockup:
 * VKJ/> logo pills, glass neon cards, the tech strip, the project
 * mini-carousel with glowing rings, the AR bottom nav + gesture hints,
 * the VR side menu / name card / My Projects card / CV banner / hint bar,
 * and a functional WebAudio ambient-hum toggle (no audio assets needed).
 */
import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Atom,
  Hexagon,
  Terminal,
  Code2,
  Database,
  User,
  BarChart3,
  FolderOpen,
  Mail,
  Home,
  Star,
  ChevronLeft,
  ChevronRight,
  Download,
  Volume2,
  VolumeX,
  LogOut,
  X,
  Maximize2,
  Move,
  Hand,
  MousePointer2,
  Glasses,
  ArrowRight,
} from 'lucide-react';
import { projectsData } from '@/app/data';
import { projectImage, publicAsset } from '@/app/lib/publicAsset';

const NEON = '#22ff5e';
const GLOW = 'shadow-[0_0_22px_rgba(34,255,94,0.35)]';
const GLASS =
  'rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] backdrop-blur-xl text-[#d6ffe2] ' + GLOW;
const CARD =
  'rounded-3xl border border-[#22ff5e]/50 bg-[rgba(4,18,11,0.62)] backdrop-blur-2xl text-[#d6ffe2] ' +
  'shadow-[0_0_30px_rgba(34,255,94,0.22)]';

export function VkjLogo() {
  return (
    <div className={GLASS + ' px-4 py-2 text-lg font-extrabold tracking-wide text-[#22ff5e]'}>
      VKJ/&gt;
    </div>
  );
}

export function IconPill({ icon: Icon, label, sub, dot }) {
  return (
    <div className={GLASS + ' flex items-center gap-2.5 px-4 py-2'}>
      {Icon ? <Icon className="h-5 w-5 text-[#22ff5e]" strokeWidth={2} /> : null}
      <div className="leading-tight">
        <p className="text-sm font-extrabold text-white">{label}</p>
        {sub ? <p className="text-[10px] font-semibold text-[#8dffab]">{sub}</p> : null}
      </div>
      {dot ? <span className="ml-1 h-2 w-2 rounded-full bg-[#22ff5e] shadow-[0_0_10px_#22ff5e]" /> : null}
    </div>
  );
}

export function RoundButton({ label, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={
        'pointer-events-auto grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] text-[#22ff5e] backdrop-blur-xl transition duration-150 hover:-translate-y-0.5 ' +
        GLOW +
        ' ' +
        className
      }
    >
      {children}
    </button>
  );
}

/* ── AR: tech strip (real tech from the site's data) ── */
const TECHS = [
  { icon: Atom, label: 'React' },
  { icon: Hexagon, label: 'Node.js' },
  { icon: Terminal, label: 'Python' },
  { icon: Code2, label: 'C++' },
  { icon: Database, label: 'MongoDB' },
];

export function TechStrip() {
  return (
    <div className={GLASS + ' flex items-center gap-4 px-5 py-2.5'}>
      {TECHS.map(({ icon: Icon, label }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span className="grid h-8 w-8 place-items-center rounded-full border border-[#22ff5e]/40 bg-[#22ff5e]/10">
            <Icon className="h-4 w-4 text-[#22ff5e]" strokeWidth={2} />
          </span>
          <span className="text-[11px] font-bold text-[#c9ffd6]">{label}</span>
        </div>
      ))}
    </div>
  );
}

/* ── AR: glowing emitter rings under the carousel ── */
export function RingStack() {
  return (
    <div className="pointer-events-none relative h-24 w-[420px]">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute left-1/2 top-1/2 rounded-[50%] border border-[#22ff5e]/55"
          style={{
            width: 180 + i * 110,
            height: 52 + i * 30,
            marginLeft: -(180 + i * 110) / 2,
            marginTop: -(52 + i * 30) / 2,
            boxShadow: `0 0 ${20 + i * 10}px rgba(34,255,94,${0.45 - i * 0.1})`,
          }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.6 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ── AR: real-project mini carousel (3 cards + arrows) ── */
export function ProjectMiniCarousel({ onSelect }) {
  const [start, setStart] = useState(0);
  const visible = [0, 1, 2].map((k) => projectsData[(start + k) % projectsData.length]);
  return (
    <div className="pointer-events-auto flex items-center gap-3">
      <button
        type="button"
        aria-label="Previous projects"
        onClick={() => setStart((s) => (s - 1 + projectsData.length) % projectsData.length)}
        className={GLASS + ' grid h-10 w-10 shrink-0 cursor-pointer place-items-center'}
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
      </button>
      {visible.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onSelect && onSelect(p)}
          className={
            'pointer-events-auto w-[170px] cursor-pointer overflow-hidden rounded-2xl border border-[#22ff5e]/50 bg-[rgba(4,18,11,0.66)] p-2 text-left backdrop-blur-xl transition duration-150 hover:-translate-y-1 ' +
            GLOW
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={projectImage(p.image.split('/').pop())}
            alt={p.title}
            className="h-[92px] w-full rounded-xl object-cover"
          />
          <p className="mt-1.5 truncate text-sm font-extrabold text-white">{p.title}</p>
          <p className="truncate text-[11px] font-semibold text-[#8dffab]">{p.subtitle}</p>
        </button>
      ))}
      <button
        type="button"
        aria-label="Next projects"
        onClick={() => setStart((s) => (s + 1) % projectsData.length)}
        className={GLASS + ' grid h-10 w-10 shrink-0 cursor-pointer place-items-center'}
      >
        <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
      </button>
    </div>
  );
}

/* ── AR: bottom nav (About Me / Skills / Projects / Contact) ── */
const NAV_ITEMS = [
  { id: 'about', label: 'About Me', icon: User },
  { id: 'skills', label: 'Skills', icon: BarChart3 },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'contact', label: 'Contact', icon: Mail },
];

export function BottomNav({ active, onNav }) {
  return (
    <div className="pointer-events-auto flex items-center gap-3">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onNav(id)}
          className={
            'flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-5 py-2.5 backdrop-blur-xl transition duration-150 hover:-translate-y-0.5 ' +
            (active === id
              ? 'border-[#22ff5e] bg-[#22ff5e]/20 text-white ' + GLOW
              : 'border-[#22ff5e]/45 bg-[rgba(4,18,11,0.6)] text-[#c9ffd6]')
          }
        >
          <Icon className="h-5 w-5 text-[#22ff5e]" strokeWidth={2} />
          <span className="text-[11px] font-extrabold">{label}</span>
        </button>
      ))}
    </div>
  );
}

/* ── AR: gesture hints + fullscreen ── */
export function ArHints({ onFullscreen }) {
  return (
    <div className="pointer-events-auto flex w-full items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className={GLASS + ' flex items-center gap-2 px-4 py-2 text-xs font-bold'}>
          <Move className="h-4 w-4 text-[#22ff5e]" strokeWidth={2.2} />
          Move
        </div>
        <div className={GLASS + ' flex items-center gap-2 px-4 py-2 text-xs font-bold'}>
          <Hand className="h-4 w-4 text-[#22ff5e]" strokeWidth={2.2} />
          Pinch to Scale
        </div>
      </div>
      <RoundButton label="Fullscreen" onClick={onFullscreen}>
        <Maximize2 className="h-4.5 w-4.5" strokeWidth={2.2} />
      </RoundButton>
    </div>
  );
}

/* ── VR: side menu (Home / Projects / Skills / Testimonials / Contact) ── */
const MENU_ITEMS = [
  { id: 'screen', label: 'Home', icon: Home },
  { id: 'gallery', label: 'Projects', icon: Code2 },
  { id: 'skills', label: 'Skills', icon: BarChart3 },
  { id: 'testimonials', label: 'Testimonials', icon: Star },
  { id: 'contactpage', label: 'Contact', icon: Mail },
];

export function SideMenu({ active, onNav }) {
  return (
    <div className="pointer-events-auto flex flex-col gap-2.5">
      {MENU_ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onNav(id)}
          className={
            'flex w-[172px] cursor-pointer items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-extrabold backdrop-blur-xl transition duration-150 hover:-translate-y-0.5 ' +
            (active === id
              ? 'border-[#22ff5e] bg-[#22ff5e]/22 text-white ' + GLOW
              : 'border-[#22ff5e]/45 bg-[rgba(4,18,11,0.6)] text-[#c9ffd6]')
          }
        >
          <Icon className="h-4.5 w-4.5 text-[#22ff5e]" strokeWidth={2.2} />
          {label}
        </button>
      ))}
    </div>
  );
}

/* ── VR: name card (tap → the About page zone) ── */
export function NameCard({ onOpenAbout }) {
  return (
    <button
      type="button"
      onClick={onOpenAbout}
      className={
        'pointer-events-auto w-[228px] cursor-pointer rounded-2xl border border-[#22ff5e]/50 bg-[rgba(4,18,11,0.62)] px-4 py-3 text-left backdrop-blur-xl transition duration-150 hover:-translate-y-0.5 ' +
        GLOW
      }
    >
      <p className="text-base font-extrabold text-white">Vidura Kavinda</p>
      <p className="text-xs font-bold leading-snug text-[#c9ffd6]">
        Fullstack Developer &amp; DevOps Engineer
      </p>
      <p className="mt-1 text-[11px] font-bold tracking-[.14em] text-[#22ff5e]">
        Dream • Code • Innovate
      </p>
    </button>
  );
}

/* ── VR: My Projects card (real projects + View All) ── */
export function MyProjectsCard({ onViewAll, onSelect }) {
  const tiles = projectsData.slice(0, 4);
  return (
    <div
      className={
        'pointer-events-auto w-[248px] rounded-2xl border border-[#22ff5e]/50 bg-[rgba(4,18,11,0.62)] p-3 backdrop-blur-xl ' +
        GLOW
      }
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-extrabold text-white">My Projects</p>
        <button
          type="button"
          onClick={onViewAll}
          className="flex cursor-pointer items-center gap-1 text-[11px] font-extrabold text-[#22ff5e] hover:underline"
        >
          View All <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {tiles.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect && onSelect(p)}
            className="cursor-pointer overflow-hidden rounded-xl border border-[#22ff5e]/35 bg-white/[.05] p-1 text-left transition duration-150 hover:-translate-y-0.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={projectImage(p.image.split('/').pop())}
              alt={p.title}
              className="h-14 w-full rounded-lg object-cover"
            />
            <p className="mt-1 truncate text-[10px] font-extrabold text-white">{p.title}</p>
            <p className="truncate text-[9px] font-semibold text-[#8dffab]">{p.subtitle}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── VR: CV banner ── */
export function CvBanner({ onDownload }) {
  return (
    <div
      className={
        'pointer-events-auto rounded-2xl border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] px-6 py-3 text-center backdrop-blur-xl ' +
        GLOW
      }
    >
      <p className="text-sm font-extrabold text-white">Let&apos;s Build Something Amazing Together</p>
      <button
        type="button"
        onClick={onDownload}
        className={
          'mt-2 flex cursor-pointer items-center gap-2 rounded-full bg-[linear-gradient(180deg,#4dff81,#22ff5e)] px-5 py-2 text-sm font-extrabold text-[#03250f] shadow-[0_10px_24px_rgba(34,255,94,0.35)] transition duration-150 hover:-translate-y-0.5'
        }
      >
        <Download className="h-4 w-4" strokeWidth={2.6} />
        Download CV
      </button>
    </div>
  );
}

/* ── VR: hint bar + exit ── */
export function VrHintBar({ onExit }) {
  return (
    <div className="pointer-events-auto flex w-full flex-wrap items-center gap-3 pr-36 sm:pr-40">
      <div className="flex flex-1 items-center justify-center gap-3">
        <div className={GLASS + ' flex items-center gap-2 px-4 py-2 text-xs font-bold'}>
          <span className="grid h-6 w-6 place-items-center rounded-md border border-[#22ff5e]/50 text-[9px] font-extrabold leading-none text-[#22ff5e]">
            WASD
          </span>
        </div>
        <div className={GLASS + ' flex items-center gap-2 px-4 py-2 text-xs font-bold'}>
          <MousePointer2 className="h-4 w-4 text-[#22ff5e]" strokeWidth={2.2} />
          Look Around
        </div>
        <div className={GLASS + ' flex items-center gap-2 px-4 py-2 text-xs font-bold'}>
          <Hand className="h-4 w-4 text-[#22ff5e]" strokeWidth={2.2} />
          Select
        </div>
      </div>
      <Link
        href="/"
        onClick={onExit}
        className={
          'flex cursor-pointer items-center gap-2 rounded-full border border-[#22ff5e]/55 bg-[rgba(4,18,11,0.62)] px-5 py-2.5 text-sm font-extrabold text-white backdrop-blur-xl transition duration-150 hover:-translate-y-0.5 ' +
          GLOW
        }
      >
        <LogOut className="h-4 w-4 text-[#22ff5e]" strokeWidth={2.4} />
        Exit VR
      </Link>
    </div>
  );
}

/* ── functional WebAudio ambient hum (mockup's sound button) ── */
export function useAmbientSound() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  const toggle = useCallback(() => {
    try {
      if (!ref.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const master = ctx.createGain();
        master.gain.value = 0.0;
        master.connect(ctx.destination);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        filter.connect(master);
        [55, 82.5, 110].forEach((f, i) => {
          const o = ctx.createOscillator();
          o.type = i === 2 ? 'triangle' : 'sine';
          o.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = i === 2 ? 0.12 : 0.3;
          o.connect(g);
          g.connect(filter);
          o.start();
        });
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.07;
        const lg = ctx.createGain();
        lg.gain.value = 90;
        lfo.connect(lg);
        lg.connect(filter.frequency);
        lfo.start();
        ref.current = { ctx, master };
      }
      const s = ref.current;
      const next = !on;
      s.master.gain.setTargetAtTime(next ? 0.05 : 0, s.ctx.currentTime, 0.25);
      setOn(next);
    } catch {
      /* audio unavailable — the button stays inert-safe */
    }
  }, [on]);

  useEffect(
    () => () => {
      try {
        ref.current && ref.current.ctx.close();
      } catch {
        /* ignore */
      }
    },
    []
  );

  return { on, toggle };
}

export { NEON };
