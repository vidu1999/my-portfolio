'use client';

/**
 * The AR tabletop hologram stage: podium + real avatar model + station arc +
 * one big content panel that swaps with the active portfolio section.
 * The orchestrator owns placement (this stage sits at its group's origin).
 */
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { projectsData } from '@/app/data';
import { getHitPose } from '../xrSession';
import {
  SECTIONS,
  Panel,
  Avatar,
  ProjectCarousel,
  SkillsPanel,
  TestimonialsPanel,
  ContactPanel,
  IntroPanel,
  AboutPanel,
  StationPanel,
  GridFloor,
} from './panels';

const STATION_ANGLES = [112.5, 139.5, 166.5, 193.5, 220.5, 247.5].map((d) => (d * Math.PI) / 180);
const STATION_SECTIONS = ['about', 'projects', 'skills', 'latest', 'testimonials', 'contact'];

function Reticle({ hitSource, visible }) {
  const ref = useRef();
  const { gl } = useThree();
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    mesh.visible = !!visible;
    if (!visible || !hitSource) return;
    const pose = getHitPose(hitSource, gl);
    if (pose) {
      mesh.position.set(pose.position.x, pose.position.y, pose.position.z);
    }
  });
  return (
    <group ref={ref} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.075, 0.095, 32]} />
        <meshBasicMaterial color="#22ff5e" transparent opacity={0.9} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.022, 16]} />
        <meshBasicMaterial color="#e8fff0" transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </group>
  );
}

function GlowRing() {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      const pulse = 0.45 + Math.sin(state.clock.elapsedTime * 1.7) * 0.18;
      ref.current.material.opacity = pulse;
    }
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <ringGeometry args={[0.34, 0.4, 48]} />
      <meshBasicMaterial color="#22ff5e" transparent opacity={0.5} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

export default function ArStage({ section = 'intro', onAction, xrHitSource = null, placed = false }) {
  const latest = useMemo(
    () => [...projectsData].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 2),
    []
  );

  return (
    <group>
      <GridFloor size={3.2} position={[0, 0, 0]} />
      <GlowRing />
      {/* podium */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.3, 0.34, 0.1, 40]} />
        <meshStandardMaterial color="#07140c" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* real avatar model */}
      <Avatar fitHeight={0.55} yOffset={0.11} position={[0, 0, 0]} />
      {/* station arc (small panels) */}
      {STATION_SECTIONS.map((id, i) => {
        const meta = SECTIONS.find((s) => s.id === id) || { label: id, glyph: '◆' };
        const a = STATION_ANGLES[i];
        return (
          <StationPanel
            key={id}
            label={meta.label}
            glyph={meta.glyph}
            position={[Math.sin(a) * 1.06, 0.36, Math.cos(a) * 1.06]}
            rotation={[0, a + Math.PI, 0]}
            action={{ type: 'section', id }}
            onAction={onAction}
          />
        );
      })}
      {/* content panel per section */}
      {section === 'intro' && <IntroPanel position={[0, 0.98, -0.02]} />}
      {section === 'about' && <AboutPanel position={[0, 0.98, -0.02]} />}
      {section === 'projects' && <ProjectCarousel position={[0, 0.98, -0.02]} onAction={onAction} />}
      {section === 'latest' && <ProjectCarousel projects={latest} position={[0, 0.98, -0.02]} onAction={onAction} />}
      {section === 'skills' && <SkillsPanel position={[0, 0.98, -0.02]} />}
      {section === 'testimonials' && <TestimonialsPanel position={[0, 0.98, -0.02]} />}
      {section === 'contact' && <ContactPanel position={[0, 0.98, -0.02]} onAction={onAction} />}
      <Reticle hitSource={xrHitSource} visible={!placed} />
    </group>
  );
}
