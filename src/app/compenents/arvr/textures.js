'use client';

/**
 * Canvas-texture hologram factory for the AR / VR scenes.
 *
 * All in-scene text is drawn onto <canvas> textures using the site's own
 * locally bundled font (Chakra Petch) — no font CDN, no troika, no network
 * dependency. Project and testimonial photos are the site's existing images,
 * drawn into the panels asynchronously.
 */
import * as THREE from 'three';
import { projectImage } from '@/app/lib/publicAsset';

const ACCENT = '#76e6ff';
const ACCENT_SOFT = '#9beeff';
const TEXT = '#f5fbff';
const DIM = '#dfeeff';
const MUTED = '#9fb3d6';
const GLASS = 'rgba(10, 16, 34, 0.88)';
const BORDER = 'rgba(118, 230, 255, 0.5)';
const FONT = (px, weight = 600) => `${weight} ${px}px 'Chakra Petch', 'Segoe UI', sans-serif`;

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function wrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const probe = line ? `${line} ${w}` : w;
    if (ctx.measureText(probe).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = probe;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Create a canvas texture with a draw callback; returns the texture. */
export function createTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Re-draw an existing texture's canvas (after an async image lands). */
export function repaintTexture(texture, draw) {
  const canvas = texture.image;
  const ctx = canvas.getContext('2d');
  draw(ctx, canvas.width, canvas.height);
  texture.needsUpdate = true;
}

function glassPanel(ctx, w, h, { glow = true } = {}) {
  if (glow) {
    ctx.shadowColor = 'rgba(118, 230, 255, 0.25)';
    ctx.shadowBlur = 34;
  }
  ctx.fillStyle = GLASS;
  roundRect(ctx, 8, 8, w - 16, h - 16, 30);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = BORDER;
  ctx.lineWidth = 5;
  roundRect(ctx, 8, 8, w - 16, h - 16, 30);
  ctx.stroke();
  // top accent line
  const grad = ctx.createLinearGradient(w * 0.2, 0, w * 0.8, 0);
  grad.addColorStop(0, 'rgba(118,230,255,0)');
  grad.addColorStop(0.5, ACCENT);
  grad.addColorStop(1, 'rgba(118,230,255,0)');
  ctx.fillStyle = grad;
  roundRect(ctx, w * 0.2, 10, w * 0.6, 6, 3);
  ctx.fill();
}

function drawTitle(ctx, title, w, y = 86, size = 52) {
  ctx.font = FONT(size, 700);
  ctx.fillStyle = ACCENT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, w / 2, y);
}

function drawImageSafe(ctx, url, x, y, w, h, r = 18, after) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
    after && after();
  };
  img.onerror = () => after && after();
  img.src = url;
}

// ── panels ────────────────────────────────────────────────────────────────

export function introTexture(profile, projectCount) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    ctx.textAlign = 'center';
    ctx.font = FONT(34, 600);
    ctx.fillStyle = ACCENT_SOFT;
    ctx.fillText('WELCOME TO MY HOLOGRAPHIC PORTFOLIO', w / 2, 128);
    ctx.font = FONT(84, 700);
    ctx.fillStyle = TEXT;
    ctx.fillText(profile.name, w / 2, 248);
    ctx.font = FONT(44, 600);
    ctx.fillStyle = ACCENT;
    ctx.fillText(profile.role, w / 2, 322);
    ctx.font = FONT(30, 500);
    ctx.fillStyle = DIM;
    const lines = wrapLines(ctx, profile.bio, w - 180);
    lines.forEach((l, i) => ctx.fillText(l, w / 2, 408 + i * 44));
    ctx.font = FONT(26, 600);
    ctx.fillStyle = MUTED;
    ctx.fillText(`${projectCount} projects  ·  tap any station to explore`, w / 2, h - 74);
  });
}

export function aboutTexture(profile) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'ABOUT ME', w);
    ctx.textAlign = 'left';
    const x = 108;
    ctx.font = FONT(36, 600);
    ctx.fillStyle = TEXT;
    const headline = wrapLines(ctx, profile.headline, w - 216);
    headline.forEach((l, i) => ctx.fillText(l, x, 190 + i * 50));
    ctx.font = FONT(28, 500);
    ctx.fillStyle = DIM;
    const body = wrapLines(ctx, profile.bio, w - 216);
    body.forEach((l, i) => ctx.fillText(l, x, 320 + i * 42));
    ctx.font = FONT(25, 500);
    ctx.fillStyle = ACCENT_SOFT;
    const short = wrapLines(ctx, `“${profile.aboutShort}”`, w - 216);
    short.forEach((l, i) => ctx.fillText(l, x, 470 + i * 40));
  });
}

export function projectCardTexture(project) {
  const tex = createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
  });
  repaintTexture(tex, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'PROJECT GALLERY', w, 74, 40);
    // image area
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    roundRect(ctx, 60, 120, 520, 340, 18);
    ctx.fill();
    drawImageSafe(ctx, projectImage(project.image.split('/').pop()), 60, 120, 520, 340, 18, () => {
      repaintTexture(tex, (c, ww) => {
        /* redraw base + text after image arrives */
        glassPanel(c, ww, h);
        drawTitle(c, 'PROJECT GALLERY', ww, 74, 40);
        // image re-clipped
        const img = new Image();
        img.onload = () => {
          c.save();
          roundRect(c, 60, 120, 520, 340, 18);
          c.clip();
          const scale = Math.max(520 / img.width, 340 / img.height);
          c.drawImage(img, 60 + (520 - img.width * scale) / 2, 120 + (340 - img.height * scale) / 2, img.width * scale, img.height * scale);
          c.restore();
          drawProjectText(c, project, ww, h);
          tex.needsUpdate = true;
        };
        img.src = projectImage(project.image.split('/').pop());
      });
    });
    drawProjectText(ctx, project, w, h);
    // counter footer
    ctx.font = FONT(24, 600);
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.fillText('◀  tap the card for details  ▶', w / 2, h - 64);
  });
  return tex;
}

function drawProjectText(ctx, project, w, h) {
  const x = 628;
  ctx.textAlign = 'left';
  ctx.font = FONT(46, 700);
  ctx.fillStyle = TEXT;
  wrapLines(ctx, project.title, w - x - 60).slice(0, 2).forEach((l, i) => ctx.fillText(l, x, 168 + i * 56));
  ctx.font = FONT(28, 600);
  ctx.fillStyle = ACCENT;
  wrapLines(ctx, project.subtitle, w - x - 60).slice(0, 2).forEach((l, i) => ctx.fillText(l, x, 268 + i * 38));
  ctx.font = FONT(24, 500);
  ctx.fillStyle = DIM;
  wrapLines(ctx, project.tech, w - x - 60).slice(0, 2).forEach((l, i) => ctx.fillText(l, x, 356 + i * 34));
  if (project.badge) {
    ctx.font = FONT(20, 700);
    const bw = ctx.measureText(project.badge).width + 36;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    roundRect(ctx, x, 428, bw, 44, 22);
    ctx.fill();
    ctx.strokeStyle = BORDER;
    ctx.lineWidth = 2;
    roundRect(ctx, x, 428, bw, 44, 22);
    ctx.stroke();
    ctx.fillStyle = ACCENT_SOFT;
    ctx.textBaseline = 'middle';
    ctx.fillText(project.badge, x + 18, 451);
    ctx.textBaseline = 'alphabetic';
  }
  if (project.date) {
    ctx.font = FONT(22, 500);
    ctx.fillStyle = MUTED;
    ctx.fillText(project.date, x, 512);
  }
}

export function projectDetailTexture(project) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, project.title.toUpperCase(), w, 84, 50);
    ctx.textAlign = 'left';
    ctx.font = FONT(30, 600);
    ctx.fillStyle = ACCENT;
    wrapLines(ctx, project.subtitle, w - 180).slice(0, 2).forEach((l, i) => ctx.fillText(l, 90, 168 + i * 42));
    ctx.font = FONT(27, 500);
    ctx.fillStyle = TEXT;
    wrapLines(ctx, project.description, w - 180).slice(0, 5).forEach((l, i) => ctx.fillText(l, 90, 272 + i * 42));
    ctx.font = FONT(25, 600);
    ctx.fillStyle = DIM;
    ctx.fillText(`Tech: ${project.tech}`, 90, 500);
    // action row labels — fixed-width boxes so tap hotspots line up exactly
    const actions = projectActions(project);
    ctx.font = FONT(24, 700);
    actions.forEach((a, i) => {
      const x = 90 + i * 290;
      const bw = 270;
      const btn = ctx.createLinearGradient(0, 536, 0, 592);
      btn.addColorStop(0, '#9beeff');
      btn.addColorStop(1, '#6ccfff');
      ctx.fillStyle = btn;
      roundRect(ctx, x, 536, bw, 56, 28);
      ctx.fill();
      ctx.fillStyle = '#173050';
      ctx.textAlign = 'center';
      ctx.fillText(a.label, x + bw / 2, 572);
    });
    ctx.textAlign = 'left';
  });
}

/** Real actions only — a button exists only when a real URL exists (no fakes). */
export function projectActions(project) {
  const actions = [];
  if (project.repo && project.repo !== '#') actions.push({ label: 'GitHub', url: project.repo });
  if (project.link && project.link !== '#' && project.link !== project.repo) {
    actions.push({ label: 'Live Demo', url: project.link });
  }
  if (project.preview && project.preview.kind === 'iframe' && project.preview.url) {
    actions.push({ label: 'Open Site', url: project.preview.url });
  }
  return actions;
}

export function skillsTexture(languageRing, skillTags) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'SKILLS & TECHNOLOGIES', w, 80, 46);
    const total = languageRing.reduce((s, l) => s + l.count, 0);
    const barX = 110;
    const barW = 560;
    languageRing.forEach((l, i) => {
      const y = 176 + i * 82;
      const pct = (l.count / total) * 100;
      ctx.font = FONT(27, 600);
      ctx.fillStyle = TEXT;
      ctx.textAlign = 'left';
      ctx.fillText(l.name, barX, y - 12);
      ctx.font = FONT(22, 600);
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'right';
      ctx.fillText(`${pct.toFixed(1)}%`, barX + barW, y - 12);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, barX, y + 6, barW, 26, 13);
      ctx.fill();
      ctx.fillStyle = l.color;
      roundRect(ctx, barX, y + 6, Math.max(26, (pct / 100) * barW), 26, 13);
      ctx.fill();
    });
    ctx.textAlign = 'left';
    ctx.font = FONT(24, 600);
    ctx.fillStyle = ACCENT;
    ctx.fillText('TOP SKILLS', 730, 180);
    ctx.font = FONT(21, 500);
    skillTags.forEach((tag, i) => {
      const y = 226 + i * 44;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 730, y - 26, 190, 38, 19);
      ctx.fill();
      ctx.fillStyle = DIM;
      ctx.fillText(tag, 748, y);
    });
  });
}

export function testimonialTexture(t) {
  const tex = createTexture(1024, 640, (ctx, w, h) => glassPanel(ctx, w, h));
  repaintTexture(tex, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'TESTIMONIALS', w, 80, 46);
    ctx.font = FONT(120, 700);
    ctx.fillStyle = 'rgba(118,230,255,0.35)';
    ctx.textAlign = 'left';
    ctx.fillText('“', 84, 236);
    ctx.font = FONT(29, 500);
    ctx.fillStyle = TEXT;
    wrapLines(ctx, t.text, w - 220).slice(0, 6).forEach((l, i) => ctx.fillText(l, 150, 200 + i * 46));
    ctx.font = FONT(28, 700);
    ctx.fillStyle = ACCENT;
    ctx.fillText(t.name, 150, 512);
    ctx.font = FONT(23, 500);
    ctx.fillStyle = MUTED;
    ctx.fillText(t.role, 150, 552);
    // stars
    ctx.font = FONT(30, 700);
    ctx.fillStyle = '#ffd75e';
    ctx.fillText('★'.repeat(t.rating || 5), w - 280, 524);
    // photo
    drawImageSafe(ctx, `per/${t.img}`, w - 240, 120, 150, 150, 75);
  });
  return tex;
}

export function contactTexture(contactInfo, projectCount) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'CONTACT TERMINAL', w, 80, 46);
    const rows = contactRows(contactInfo);
    rows.forEach((r, i) => {
      const y = 168 + i * 74;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 110, y - 34, w - 220, 58, 29);
      ctx.fill();
      ctx.strokeStyle = 'rgba(118,230,255,0.30)';
      ctx.lineWidth = 2;
      roundRect(ctx, 110, y - 34, w - 220, 58, 29);
      ctx.stroke();
      ctx.font = FONT(24, 700);
      ctx.fillStyle = ACCENT;
      ctx.textAlign = 'left';
      ctx.fillText(r.label, 140, y + 2);
      ctx.font = FONT(23, 500);
      ctx.fillStyle = TEXT;
      ctx.fillText(r.value, 380, y + 2);
    });
    ctx.font = FONT(21, 500);
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.fillText(`${projectCount} projects live · built with Next.js + Three.js`, w / 2, h - 62);
    ctx.textAlign = 'left';
  });
}

/** Row metadata for tap hotspots — mirrors what contactTexture draws. */
export function contactRows(contactInfo) {
  return [
    { label: 'EMAIL', value: contactInfo.email, action: { type: 'url', url: `mailto:${contactInfo.email}` } },
    { label: 'PHONE', value: contactInfo.phone, action: { type: 'url', url: contactInfo.phoneHref } },
    { label: 'GITHUB', value: 'github.com/Vidu1999', action: { type: 'url', url: contactInfo.github } },
    { label: 'LINKEDIN', value: 'vidura-kavinda', action: { type: 'url', url: contactInfo.linkedin } },
    { label: 'CV', value: 'Download Resume (PDF)', action: { type: 'cv' } },
  ];
}

export function namePlateTexture(profile) {
  return createTexture(768, 256, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    ctx.textAlign = 'center';
    ctx.font = FONT(58, 700);
    ctx.fillStyle = TEXT;
    ctx.fillText(profile.name, w / 2, 104);
    ctx.font = FONT(34, 600);
    ctx.fillStyle = ACCENT;
    ctx.fillText(profile.role, w / 2, 172);
  });
}

export function stationTexture(label, glyph = '◆') {
  return createTexture(384, 256, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    ctx.textAlign = 'center';
    ctx.font = FONT(72, 700);
    ctx.fillStyle = ACCENT;
    ctx.fillText(glyph, w / 2, 102);
    ctx.font = FONT(36, 700);
    ctx.fillStyle = TEXT;
    ctx.fillText(label.toUpperCase(), w / 2, 182);
  });
}

export function screenTexture(project) {
  // big VR desk screen: screenshot + title bar
  const tex = createTexture(1024, 576, (ctx, w, h) => {
    ctx.fillStyle = '#0a1022';
    roundRect(ctx, 0, 0, w, h, 26);
    ctx.fill();
  });
  repaintTexture(tex, (ctx, w, h) => {
    ctx.fillStyle = '#0a1022';
    roundRect(ctx, 0, 0, w, h, 26);
    ctx.fill();
    ctx.fillStyle = 'rgba(118,230,255,0.12)';
    roundRect(ctx, 0, 0, w, 84, 26);
    ctx.fill();
    ctx.font = FONT(38, 700);
    ctx.fillStyle = ACCENT;
    ctx.textAlign = 'left';
    ctx.fillText(project.title, 36, 56);
    ctx.font = FONT(24, 500);
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'right';
    ctx.fillText(project.tech, w - 36, 56);
    drawImageSafe(ctx, projectImage(project.image.split('/').pop()), 0, 96, w, h - 96, 0);
  });
  return tex;
}

export function gridFloorTexture() {
  return createTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#081026';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(118,230,255,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      const p = (i / 8) * w;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, h);
      ctx.moveTo(0, p);
      ctx.lineTo(w, p);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(118,230,255,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  });
}

// ── real-page content zones (About page, Contact page) ─────────────────────

/** The About page's hero/bio divs: greeting, name, role, real bio, real stats. */
export function aboutPageTexture(profile) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    ctx.textAlign = 'center';
    ctx.font = FONT(26, 600);
    ctx.fillStyle = ACCENT_SOFT;
    ctx.fillText('HELLO! I AM', w / 2, 78);
    ctx.font = FONT(62, 700);
    ctx.fillStyle = TEXT;
    ctx.fillText('VIDURA KAVINDA', w / 2, 148);
    ctx.font = FONT(30, 600);
    ctx.fillStyle = ACCENT;
    ctx.fillText(`I'm a ${profile.role}`, w / 2, 204);
    ctx.font = FONT(24, 500);
    ctx.fillStyle = DIM;
    wrapLines(ctx, `${profile.headline} ${profile.bio}`, w - 170)
      .slice(0, 4)
      .forEach((l, i) => ctx.fillText(l, w / 2, 272 + i * 38));
    // the About page's StatBadge row (real values)
    [
      ['6+', 'Years'],
      ['15+', 'Projects'],
      ['15+', 'Clients'],
    ].forEach(([num, label], i) => {
      const x = w / 2 + (i - 1) * 226;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, x - 100, 478, 200, 100, 18);
      ctx.fill();
      ctx.font = FONT(42, 700);
      ctx.fillStyle = TEXT;
      ctx.fillText(num, x, 518);
      ctx.font = FONT(22, 600);
      ctx.fillStyle = MUTED;
      ctx.fillText(label, x, 556);
    });
  });
}

/** The About page's language ring data + real connect rows (GitHub/LinkedIn/CV). */
export function aboutExtrasTexture(languageRing, contactInfo) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'LANGUAGES & CONNECT', w, 76, 42);
    const total = languageRing.reduce((s, l) => s + l.count, 0);
    // left: the About page's language ring as rows (real counts + percentages)
    ctx.textAlign = 'left';
    ctx.font = FONT(26, 600);
    ctx.fillStyle = ACCENT;
    ctx.fillText('LANGUAGES', 92, 152);
    languageRing.forEach((l, i) => {
      const y = 208 + i * 66;
      const pct = (l.count / total) * 100;
      ctx.font = FONT(26, 600);
      ctx.fillStyle = TEXT;
      ctx.textAlign = 'left';
      ctx.fillText(l.name, 92, y);
      ctx.font = FONT(22, 500);
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'right';
      ctx.fillText(`${l.count} \u00b7 ${pct.toFixed(1)}%`, 520, y);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 92, y + 12, 428, 14, 7);
      ctx.fill();
      ctx.fillStyle = l.color;
      roundRect(ctx, 92, y + 12, Math.max(14, (pct / 100) * 428), 14, 7);
      ctx.fill();
    });
    // right: real connect rows (same data + actions as the contact rows)
    ctx.textAlign = 'left';
    ctx.font = FONT(26, 600);
    ctx.fillStyle = ACCENT;
    ctx.fillText('CONNECT', 570, 152);
    contactRows(contactInfo).slice(2).forEach((r, i) => {
      const y = 196 + i * 70;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 570, y, 364, 56, 28);
      ctx.fill();
      ctx.font = FONT(19, 700);
      ctx.fillStyle = ACCENT;
      ctx.fillText(r.label, 598, y + 35);
      ctx.font = FONT(18, 500);
      ctx.fillStyle = TEXT;
      ctx.fillText(String(r.value).slice(0, 26), 720, y + 35);
    });
    ctx.textAlign = 'center';
    ctx.font = FONT(21, 500);
    ctx.fillStyle = MUTED;
    ctx.fillText('Tap a connect row to open the real link', w / 2, h - 40);
  });
}

/** The Contact page's divs: hero copy + the real info rows + form note. */
export function contactPageTexture(contactInfo, projectCount) {
  return createTexture(1024, 640, (ctx, w, h) => {
    glassPanel(ctx, w, h);
    drawTitle(ctx, 'CONTACT ME', w, 70, 44);
    ctx.textAlign = 'center';
    ctx.font = FONT(25, 600);
    ctx.fillStyle = ACCENT_SOFT;
    ctx.fillText("Let's build something extraordinary together.", w / 2, 126);
    ctx.font = FONT(22, 500);
    ctx.fillStyle = DIM;
    ctx.fillText("Reach out and I'll get back within 24 hours.", w / 2, 162);
    // real info rows (same actions as the contact rows)
    contactRows(contactInfo).forEach((r, i) => {
      const y = 230 + i * 62;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 110, y, w - 220, 50, 25);
      ctx.fill();
      ctx.font = FONT(21, 700);
      ctx.fillStyle = ACCENT;
      ctx.textAlign = 'left';
      ctx.fillText(r.label, 140, y + 32);
      ctx.font = FONT(21, 500);
      ctx.fillStyle = TEXT;
      ctx.fillText(String(r.value), 380, y + 32);
    });
    ctx.textAlign = 'center';
    ctx.font = FONT(21, 500);
    ctx.fillStyle = MUTED;
    ctx.fillText('Fill out the form and I\u2019ll respond as soon as possible.', w / 2, h - 34);
    void projectCount;
  });
}
