'use client';

/**
 * Holographic panel primitives shared by the AR stage and the VR workspace.
 * Every panel is a real 3D object with its own tap/select action — content
 * comes exclusively from the portfolio's own data (projectsData and the
 * AR/VR exports of src/app/data.js).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';
import {
  projectsData,
  testimonials,
  profileIntro,
  skillTags,
  languageRingData,
  contactInfo,
} from '@/app/data';
import { modelAsset, publicAsset } from '@/app/lib/publicAsset';
import {
  introTexture,
  aboutTexture,
  aboutPageTexture,
  aboutExtrasTexture,
  projectCardTexture,
  projectDetailTexture,
  skillsTexture,
  testimonialTexture,
  contactTexture,
  contactPageTexture,
  contactRows,
  namePlateTexture,
  stationTexture,
  screenTexture,
  gridFloorTexture,
  projectActions,
} from '../textures';

export const SECTIONS = [
  { id: 'intro', label: 'Intro', glyph: '◈' },
  { id: 'about', label: 'About', glyph: '◉' },
  { id: 'projects', label: 'Projects', glyph: '▤' },
  { id: 'skills', label: 'Skills', glyph: '✦' },
  { id: 'latest', label: 'Latest', glyph: '★' },
  { id: 'testimonials', label: 'Reviews', glyph: '❝' },
  { id: 'contact', label: 'Contact', glyph: '✉' },
];

function useTexture(factory, deps) {
  // factory is a stable closure at each call site; deps carry re-creation
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const texture = useMemo(factory, deps);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** Flat hologram panel. Registers userData.action for unified tap/XR raycasts. */
export function Panel({ texture, width, height, action, onAction, renderOrder = 0, ...props }) {
  const meshRef = useRef();
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return undefined;
    if (action && onAction) {
      mesh.userData.action = () => onAction(action);
    }
    return () => {
      delete mesh.userData.action;
    };
  }, [action, onAction]);
  return (
    <group {...props}>
      <mesh ref={meshRef} renderOrder={renderOrder}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          transparent
          depthWrite={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0, -0.004]} renderOrder={renderOrder - 1}>
        <planeGeometry args={[width + 0.018, height + 0.018]} />
        <meshBasicMaterial color="#76e6ff" transparent opacity={0.14} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Invisible hotspot plane (opacity 0 but raycastable). */
function Hotspot({ width, height, action, onAction, ...props }) {
  const meshRef = useRef();
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return undefined;
    mesh.userData.action = () => onAction(action);
    return () => {
      delete mesh.userData.action;
    };
  }, [action, onAction]);
  return (
    <mesh ref={meshRef} {...props}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** vkjanime.glb (the portfolio's real avatar model), auto-fit like VkjAnime. */
export function Avatar({ fitHeight = 0.55, yOffset = 0, ...props }) {
  const { scene, animations } = useGLTF(modelAsset('vkjanime.glb'));
  const { actions } = useAnimations(animations, scene);
  const inner = useRef();
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    if (box.isEmpty()) return { scale: 1, position: [0, 0, 0] };
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const scale = size.y > 0 ? fitHeight / size.y : 1;
    return {
      scale,
      position: [-center.x * scale, -center.y * scale + yOffset, -center.z * scale],
    };
  }, [scene, fitHeight, yOffset]);
  useEffect(() => {
    const first = Object.values(actions)[0];
    if (first) {
      first.reset().play();
    }
  }, [actions]);
  useFrame((state) => {
    if (inner.current) {
      inner.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.32;
    }
  });
  return (
    <group {...props}>
      <group ref={inner} scale={fit.scale} position={fit.position}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

// ── project gallery (card carousel + detail) ─────────────────────────────

export function ProjectCarousel({ projects = projectsData, onAction, ...props }) {
  const [index, setIndex] = useState(0);
  const [detail, setDetail] = useState(false);
  const project = projects[index];
  const cardTex = useTexture(() => projectCardTexture(project), [project]);
  const detailTex = useTexture(
    () => projectDetailTexture(project),
    [project]
  );
  const actions = projectActions(project);
  const prevTex = useTexture(() => stationTexture('◀', '◀'), []);
  const nextTex = useTexture(() => stationTexture('▶', '▶'), []);

  return (
    <group {...props}>
      {detail ? (
        <Panel
          texture={detailTex}
          width={0.86}
          height={0.54}
          position={[0, 0, 0.02]}
          renderOrder={3}
          action={{ type: 'noop' }}
          onAction={() => setDetail(false)}
        />
      ) : (
        <Panel
          texture={cardTex}
          width={0.86}
          height={0.54}
          action={{ type: 'noop' }}
          onAction={() => setDetail(true)}
        />
      )}
      {/* detail action hotspots (fixed boxes at x 90/380/670 of 1024px) */}
      {detail &&
        actions.map((a, i) => (
          <Hotspot
            key={a.label}
            width={0.227}
            height={0.048}
            position={[-0.24 + i * 0.242, -0.205, 0.05]}
            action={a.url ? { type: 'url', url: a.url } : { type: 'cv' }}
            onAction={onAction}
          />
        ))}
      {/* chevrons */}
      <Panel
        texture={prevTex}
        width={0.11}
        height={0.11}
        position={[-0.53, 0, 0.01]}
        action={{ type: 'noop' }}
        onAction={() => {
          setDetail(false);
          setIndex((i) => (i - 1 + projects.length) % projects.length);
        }}
      />
      <Panel
        texture={nextTex}
        width={0.11}
        height={0.11}
        position={[0.53, 0, 0.01]}
        action={{ type: 'noop' }}
        onAction={() => {
          setDetail(false);
          setIndex((i) => (i + 1) % projects.length);
        }}
      />
    </group>
  );
}

// ── skills ───────────────────────────────────────────────────────────────

export function SkillsPanel({ onAction, ...props }) {
  const texture = useTexture(() => skillsTexture(languageRingData, skillTags), []);
  return <Panel texture={texture} width={0.86} height={0.54} {...props} />;
}

// ── testimonials ─────────────────────────────────────────────────────────

export function TestimonialsPanel({ onAction, ...props }) {
  return (
    <group {...props}>
      {testimonials.map((t, i) => (
        <TestimonialCard key={t.name} testimonial={t} position={[(i - 0.5) * 0.72, 0, 0]} />
      ))}
    </group>
  );
}

function TestimonialCard({ testimonial, ...props }) {
  const texture = useTexture(() => testimonialTexture(testimonial), [testimonial]);
  return <Panel texture={texture} width={0.62} height={0.39} {...props} />;
}

// ── contact terminal ─────────────────────────────────────────────────────

export function ContactPanel({ onAction, ...props }) {
  const texture = useTexture(() => contactTexture(contactInfo, projectsData.length), []);
  const rows = contactRows(contactInfo);
  // texture px → panel units (1024×640 canvas on 0.86×0.54 panel)
  const W = 0.86;
  const H = 0.54;
  return (
    <group {...props}>
      <Panel texture={texture} width={W} height={H} />
      {rows.map((r, i) => {
        const py = 168 + i * 74;
        const y = H / 2 - (py / 640) * H;
        return (
          <Hotspot
            key={r.label}
            width={W * 0.78}
            height={(58 / 640) * H * 1.15}
            position={[0, y, 0.03]}
            action={r.action}
            onAction={onAction}
          />
        );
      })}
    </group>
  );
}

// ── real-content zones: all projects, About page, Contact page ────────────

/** Detail overlay for one wall card — mounted only while open (lazy texture). */
function WallDetail({ project, onAction, onClose }) {
  const detailTex = useTexture(() => projectDetailTexture(project), [project]);
  const actions = projectActions(project);
  return (
    <group position={[0, 0, 0.02]}>
      <Panel
        texture={detailTex}
        width={0.86}
        height={0.54}
        renderOrder={3}
        action={{ type: 'noop' }}
        onAction={onClose}
      />
      {actions.map((a, i) => (
        <Hotspot
          key={a.label}
          width={0.227}
          height={0.048}
          position={[-0.24 + i * 0.242, -0.205, 0.05]}
          action={a.url ? { type: 'url', url: a.url } : { type: 'cv' }}
          onAction={onAction}
        />
      ))}
    </group>
  );
}

/** One real project card on the gallery wall — tap for details, real actions. */
export function ProjectWallCard({ project, onAction, ...props }) {
  const [detail, setDetail] = useState(false);
  const cardTex = useTexture(() => projectCardTexture(project), [project]);
  return (
    <group {...props}>
      <Panel
        texture={cardTex}
        width={0.86}
        height={0.54}
        action={{ type: 'noop' }}
        onAction={() => setDetail(true)}
      />
      {detail && <WallDetail project={project} onAction={onAction} onClose={() => setDetail(false)} />}
    </group>
  );
}

/** The gallery wall: every real project, walk along it and tap any card. */
export function ProjectWall({ onAction, ...props }) {
  const titleTex = useTexture(() => stationTexture('PROJECT GALLERY', '\u25a6'), []);
  return (
    <group {...props}>
      <Panel texture={titleTex} width={1.28} height={0.85} position={[0, 2.72, 0]} />
      {projectsData.map((p, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const cx = (col - (row === 0 ? 3 : 2.5)) * 0.95;
        return (
          <ProjectWallCard
            key={p.id}
            project={p}
            onAction={onAction}
            position={[cx, row === 0 ? 1.92 : 1.3, 0]}
          />
        );
      })}
    </group>
  );
}

/** The About page's hero/bio divs, rendered large. */
export function AboutPagePanel(props) {
  const texture = useTexture(() => aboutPageTexture(profileIntro), []);
  return <Panel texture={texture} width={1.62} height={1.01} {...props} />;
}

/** The About page's language data + real connect rows (tappable). */
export function AboutExtrasPanel({ onAction, ...props }) {
  const texture = useTexture(() => aboutExtrasTexture(languageRingData, contactInfo), []);
  const connects = contactRows(contactInfo).slice(2);
  const W = 1.62;
  const H = 1.01;
  return (
    <group {...props}>
      <Panel texture={texture} width={W} height={H} />
      {connects.map((r, i) => {
        const py = 196 + i * 70 + 28;
        const y = H / 2 - (py / 640) * H;
        return (
          <Hotspot
            key={r.label}
            width={W * 0.36}
            height={(56 / 640) * H * 1.15}
            position={[(752 / 1024 - 0.5) * W, y, 0.03]}
            action={r.action}
            onAction={onAction}
          />
        );
      })}
    </group>
  );
}

/** The Contact page's hero copy + real info rows (tappable). */
export function ContactPagePanel({ onAction, ...props }) {
  const texture = useTexture(() => contactPageTexture(contactInfo, projectsData.length), []);
  const rows = contactRows(contactInfo);
  const W = 1.62;
  const H = 1.01;
  return (
    <group {...props}>
      <Panel texture={texture} width={W} height={H} />
      {rows.map((r, i) => {
        const py = 230 + i * 62 + 25;
        const y = H / 2 - (py / 640) * H;
        return (
          <Hotspot
            key={r.label}
            width={W * 0.78}
            height={(50 / 640) * H * 1.25}
            position={[0, y, 0.03]}
            action={r.action}
            onAction={onAction}
          />
        );
      })}
    </group>
  );
}

// ── misc panels ──────────────────────────────────────────────────────────

export function IntroPanel({ onAction, ...props }) {
  const texture = useTexture(() => introTexture(profileIntro, projectsData.length), []);
  return <Panel texture={texture} width={0.86} height={0.54} {...props} />;
}

export function AboutPanel({ onAction, ...props }) {
  const texture = useTexture(() => aboutTexture(profileIntro), []);
  return <Panel texture={texture} width={0.86} height={0.54} {...props} />;
}

export function NamePlate({ ...props }) {
  const texture = useTexture(() => namePlateTexture(profileIntro), []);
  return <Panel texture={texture} width={0.52} height={0.175} {...props} />;
}

export function StationPanel({ label, glyph, action, onAction, ...props }) {
  const texture = useTexture(() => stationTexture(label, glyph), [label, glyph]);
  return <Panel texture={texture} width={0.3} height={0.2} action={action} onAction={onAction} {...props} />;
}

// ── VR desk screen with project carousel ─────────────────────────────────

export function ProjectScreen({ onAction, ...props }) {
  const [index, setIndex] = useState(0);
  const project = projectsData[index];
  const texture = useTexture(() => screenTexture(project), [project]);
  const actions = projectActions(project);
  const W = 1.72;
  const H = 0.97;
  return (
    <group {...props}>
      <mesh>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* left/right quarters = prev/next, center = open real links of this project */}
      <Hotspot width={W * 0.24} height={H} position={[-W * 0.38, 0, 0.03]} action={{ type: 'noop' }} onAction={() => setIndex((i) => (i - 1 + projectsData.length) % projectsData.length)} />
      <Hotspot width={W * 0.24} height={H} position={[W * 0.38, 0, 0.03]} action={{ type: 'noop' }} onAction={() => setIndex((i) => (i + 1) % projectsData.length)} />
      <Hotspot width={W * 0.5} height={H} position={[0, 0, 0.03]} action={{ type: 'noop' }} onAction={() => {
        if (actions.length > 0 && actions[0].url) onAction && onAction({ type: 'url', url: actions[0].url });
      }} />
    </group>
  );
}

// ── floor ────────────────────────────────────────────────────────────────

export function GridFloor({ size = 8, ...props }) {
  const texture = useTexture(() => {
    const t = gridFloorTexture();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(size / 2, size / 2);
    return t;
  }, [size]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} {...props}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={texture} transparent opacity={0.85} toneMapped={false} />
    </mesh>
  );
}

/** Waypoint ring on the floor → navigates the camera. */
export function Waypoint({ action, onAction, active = false, ...props }) {
  return (
    <group {...props}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.22, 32]} />
        <meshBasicMaterial
          color={active ? '#9beeff' : '#76e6ff'}
          transparent
          opacity={active ? 0.85 : 0.4}
          side={THREE.DoubleSide}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <Hotspot width={0.5} height={0.5} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} action={action} onAction={onAction} />
    </group>
  );
}
