'use client';

/**
 * The portfolio's real panel kit, shared with the hero (Portfolio3D.jsx):
 * - PANEL_CSS: the site's actual :root variables, keyframes (shine, drift,
 *   meterIn, electricBorderPulse), .bg-grid background, .panel glass recipe
 *   and the .panel-electric-* animated border system — copied verbatim.
 * - ElectricPanelBorder: the site's SVG turbulence "electric frame"
 *   animation, copied verbatim from Portfolio3D.jsx.
 */
import { useId } from 'react';

export const PANEL_CSS = `
        :root{
          --bg-1:#0a1022;
          --bg-2:#101a33;
          --bg-3:#18274a;
          --panel:rgba(255,255,255,.12);
          --panel-2:rgba(255,255,255,.06);
          --line:rgba(255,255,255,.18);
          --white:#f5fbff;
          --text:#dfeeff;
          --muted:#9fb3d6;
          --cyan:#76e6ff;
          --cyan-2:#3eb7ff;
          --blue:#5f87ff;
          --shadow:0 28px 50px rgba(5,12,28,.45);
          --radius:28px;
          --soft:0 0 0 1px rgba(255,255,255,.08) inset, 0 12px 30px rgba(0,0,0,.24), 0 0 40px rgba(118,230,255,.08);
        }

        @keyframes shine{
          0%{transform:translateX(-120%) skewX(-18deg)}
          100%{transform:translateX(180%) skewX(-18deg)}
        }

        @keyframes meterIn{
          from{transform:scaleX(.1); opacity:.4}
          to{transform:scaleX(1); opacity:1}
        }

        @keyframes drift{
          0%,100%{translate:0 0}
          50%{translate:0 -14px}
        }

        @keyframes electricBorderPulse{
          0%,100%{
            opacity:.55;
          }
          50%{
            opacity:1;
          }
        }

        .bg-grid,
        .bg-grid::before,
        .bg-grid::after{
          position:fixed;
          inset:0;
          pointer-events:none;
        }

        .bg-grid{
          background-image:
            linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px);
          background-size:40px 40px;
          -webkit-mask-image:radial-gradient(circle at 50% 45%, black 25%, transparent 80%);
          mask-image:radial-gradient(circle at 50% 45%, black 25%, transparent 80%);
          opacity:.35;
        }

        .bg-grid::before{
          content:"";
          background:
            radial-gradient(circle at 15% 30%, rgba(118,230,255,.7) 0 2px, transparent 3px),
            radial-gradient(circle at 82% 24%, rgba(118,230,255,.5) 0 2px, transparent 3px),
            radial-gradient(circle at 76% 72%, rgba(95,135,255,.5) 0 2px, transparent 3px),
            radial-gradient(circle at 28% 82%, rgba(118,230,255,.55) 0 2px, transparent 3px),
            radial-gradient(circle at 42% 18%, rgba(255,255,255,.55) 0 1.5px, transparent 2.5px);
          opacity:.8;
          filter:blur(.2px);
        }

        .bg-grid::after{
          content:"";
          background:
            radial-gradient(closest-side, rgba(118,230,255,.18), transparent 70%) 12% 22%/180px 180px no-repeat,
            radial-gradient(closest-side, rgba(95,135,255,.16), transparent 70%) 88% 18%/220px 220px no-repeat,
            radial-gradient(closest-side, rgba(118,230,255,.10), transparent 70%) 50% 88%/420px 140px no-repeat;
          filter:blur(20px);
          opacity:.85;
        }

        .panel{
          transform-style:preserve-3d;
          transition:transform .28s ease, box-shadow .28s ease, border-color .28s ease;
        }

        .panel > :not(.panel-electric-frame){
          position:relative;
          z-index:1;
        }

        .panel::before{
          content:"";
          position:absolute;
          inset:1px;
          border-radius:calc(28px - 1px);
          pointer-events:none;
          background:
            linear-gradient(140deg, rgba(255,255,255,.18), transparent 25%),
            linear-gradient(180deg, transparent 60%, rgba(118,230,255,.08));
          -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          padding:1px;
          -webkit-mask-composite:xor;
          mask-composite:exclude;
          opacity:.85;
          border-radius:inherit;
        }

        .panel::after{
          content:"";
          position:absolute;
          inset:auto -35% 72% -10%;
          height:36%;
          background:linear-gradient(110deg, transparent 20%, rgba(255,255,255,.28) 40%, transparent 60%);
          transform:skewX(-18deg);
          opacity:.45;
          pointer-events:none;
          animation:shine 9s linear infinite;
        }

        .panel:hover{
          border-color:rgba(118,230,255,.45)!important;
          box-shadow:
            0 0 0 1px rgba(118,230,255,.16) inset,
            0 18px 44px rgba(2,7,20,.46),
            0 0 44px rgba(118,230,255,.14)!important;
        }

        .panel-electric-frame{
          --electric-border-color:#00ff41;
          --electric-light-color:rgba(0,255,65,.98);
          --electric-gradient-color:rgba(0,255,65,.2);
          z-index:0;
          opacity:0;
          transition:opacity .22s ease;
        }

        .panel-electric-svg{
          position:absolute;
        }

        .panel-electric-inner{
          position:absolute;
          inset:0;
        }

        .panel-electric-border-outer,
        .panel-electric-main,
        .panel-electric-glow-1,
        .panel-electric-glow-2,
        .panel-electric-overlay-1,
        .panel-electric-overlay-2,
        .panel-electric-background{
          position:absolute;
          inset:0;
          border-radius:inherit;
        }

        .panel-electric-border-outer{
          border:2px solid rgba(118,230,255,.35);
          transform:translate(3px,3px);
        }

        .panel-electric-main{
          border:2px solid var(--electric-border-color);
          transform:translate(-3px,-3px);
          background:transparent;
        }

        .panel-electric-glow-1{
          border:2px solid rgba(118,230,255,.55);
          filter:blur(1px);
        }

        .panel-electric-glow-2{
          border:2px solid var(--electric-light-color);
          filter:blur(4px);
        }

        .panel-electric-overlay-1,
        .panel-electric-overlay-2{
          transform:scale(1.04);
          filter:blur(14px);
          background:linear-gradient(-30deg, rgba(255,255,255,.9), transparent 30%, transparent 70%, rgba(255,255,255,.9));
          mix-blend-mode:screen;
        }

        .panel-electric-overlay-1{
          opacity:.55;
        }

        .panel-electric-overlay-2{
          opacity:.28;
        }

        .panel-electric-background{
          transform:scale(1.06);
          filter:blur(24px);
          opacity:.18;
          background:linear-gradient(-30deg, var(--electric-light-color), transparent, var(--electric-border-color));
        }

        .panel-electric-frame.is-active{
          opacity:1;
          animation:electricBorderPulse 1.3s ease-in-out infinite;
        }
`;

export function ElectricPanelBorder({ active }) {
  const filterId = useId().replace(/:/g, '');

  return (
    <div
      className={'panel-electric-frame absolute inset-0 pointer-events-none' + (active ? ' is-active' : '')}
      aria-hidden="true"
    >
      {active && (
        <svg className="panel-electric-svg absolute h-0 w-0">
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise1" seed="1" />
              <feOffset in="noise1" dx="0" dy="0" result="offsetNoise1">
                <animate attributeName="dy" values="700; 0" dur="6s" repeatCount="indefinite" calcMode="linear" />
              </feOffset>

              <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise2" seed="1" />
              <feOffset in="noise2" dx="0" dy="0" result="offsetNoise2">
                <animate attributeName="dy" values="0; -700" dur="6s" repeatCount="indefinite" calcMode="linear" />
              </feOffset>

              <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise3" seed="2" />
              <feOffset in="noise3" dx="0" dy="0" result="offsetNoise3">
                <animate attributeName="dx" values="490; 0" dur="6s" repeatCount="indefinite" calcMode="linear" />
              </feOffset>

              <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="10" result="noise4" seed="2" />
              <feOffset in="noise4" dx="0" dy="0" result="offsetNoise4">
                <animate attributeName="dx" values="0; -490" dur="6s" repeatCount="indefinite" calcMode="linear" />
              </feOffset>

              <feComposite in="offsetNoise1" in2="offsetNoise2" result="part1" />
              <feComposite in="offsetNoise3" in2="offsetNoise4" result="part2" />
              <feBlend in="part1" in2="part2" mode="color-dodge" result="combinedNoise" />
              <feDisplacementMap in="SourceGraphic" in2="combinedNoise" scale="30" xChannelSelector="R" yChannelSelector="B" />
            </filter>
          </defs>
        </svg>
      )}

      <div className="panel-electric-inner">
        <div className="panel-electric-border-outer">
          <div
            className="panel-electric-main"
            style={{ filter: active ? `url(#${filterId})` : undefined }}
          />
        </div>
        <div className="panel-electric-glow-1" />
        <div className="panel-electric-glow-2" />
      </div>

      <div className="panel-electric-overlay-1" />
      <div className="panel-electric-overlay-2" />
      <div className="panel-electric-background" />
    </div>
  );
}
