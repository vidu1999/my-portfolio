'use client';

/**
 * The VR developer workspace: desk + big project screen, floating holographic
 * panels, the real avatar model on a pedestal, contact console and floor
 * waypoints for interactive navigation. In immersive VR, controllers get
 * ray-wands and select; in the walkthrough fallback the same objects respond
 * to taps/clicks.
 */
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  Panel,
  Avatar,
  ProjectScreen,
  SkillsPanel,
  TestimonialsPanel,
  ContactPanel,
  AboutPanel,
  NamePlate,
  StationPanel,
  GridFloor,
  Waypoint,
  ProjectWall,
  AboutPagePanel,
  AboutExtrasPanel,
  ContactPagePanel,
} from './panels';

function XRControllers({ onAction }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const raycaster = new THREE.Raycaster();
    const tmp = new THREE.Matrix4();
    const pick = () => {
      [0, 1].forEach((i) => {
        /* placeholder to keep closure structure simple */
      });
    };
    const handlers = [0, 1].map((i) => () => {
      const controller = gl.xr.getController(i);
      tmp.identity().extractRotation(controller.matrixWorld);
      raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
      raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tmp);
      const hits = raycaster.intersectObjects(scene.children, true);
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
    });
    [0, 1].forEach((i) => gl.xr.getController(i).addEventListener('select', handlers[i]));
    return () => {
      [0, 1].forEach((i) => gl.xr.getController(i).removeEventListener('select', handlers[i]));
    };
  }, [gl, scene]);

  return (
    <>
      {[0, 1].map((i) => (
        <primitive key={i} object={gl.xr.getController(i)}>
          <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.018, 0.1, 10]} />
            <meshBasicMaterial color="#0d2416" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0035, 0.0035, 1, 6]} />
            <meshBasicMaterial color="#22ff5e" transparent opacity={0.55} toneMapped={false} />
          </mesh>
        </primitive>
      ))}
    </>
  );
}

function DeskAndScreen({ onAction }) {
  return (
    <group>
      {/* desk */}
      <mesh position={[0, 0.72, -1.35]}>
        <boxGeometry args={[2.1, 0.07, 0.72]} />
        <meshStandardMaterial color="#0a1710" metalness={0.4} roughness={0.45} />
      </mesh>
      {[-0.92, 0.92].map((x) => (
        <mesh key={x} position={[x, 0.36, -1.35]}>
          <boxGeometry args={[0.08, 0.72, 0.6]} />
          <meshStandardMaterial color="#071009" metalness={0.3} roughness={0.6} />
        </mesh>
      ))}
      {/* neon strip on desk edge */}
      <mesh position={[0, 0.765, -1.0]}>
        <boxGeometry args={[2.05, 0.012, 0.012]} />
        <meshBasicMaterial color="#22ff5e" toneMapped={false} />
      </mesh>
      {/* screen frame + display */}
      <mesh position={[0, 1.55, -1.74]}>
        <boxGeometry args={[1.86, 1.1, 0.05]} />
        <meshStandardMaterial color="#050d08" metalness={0.5} roughness={0.4} />
      </mesh>
      <ProjectScreen position={[0, 1.55, -1.71]} onAction={onAction} />
    </group>
  );
}

export default function VrWorkspace({ section = 'screen', onAction, xr = false }) {
  return (
    <group>
      <GridFloor size={9} position={[0, 0, 0]} />
      {/* ambient lights */}
      <ambientLight intensity={0.55} />
      <directionalLight position={[2.5, 4, 2]} intensity={0.8} />
      <pointLight position={[0, 2.2, -1.2]} intensity={0.6} color="#22ff5e" />

      <DeskAndScreen onAction={onAction} />

      {/* floating holographic panels */}
      <AboutPanel position={[-1.62, 1.5, -0.55]} rotation={[0, 0.72, 0]} scale={0.92} />
      <SkillsPanel position={[1.62, 1.5, -0.55]} rotation={[0, -0.72, 0]} scale={0.92} />
      <TestimonialsPanel position={[1.95, 1.05, 0.55]} rotation={[0, -1.05, 0]} scale={0.78} />
      <ContactPanel position={[1.28, 0.95, -1.15]} rotation={[0, -0.5, 0]} scale={0.8} onAction={onAction} />

      {/* avatar pedestal + real model + nameplate */}
      <mesh position={[-1.15, 0.25, -1.05]}>
        <cylinderGeometry args={[0.3, 0.36, 0.5, 32]} />
        <meshStandardMaterial color="#07140c" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[-1.15, 0.515, -1.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 0.32, 40]} />
        <meshBasicMaterial color="#22ff5e" transparent opacity={0.6} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <Avatar fitHeight={0.85} yOffset={0.52} position={[-1.15, 0, -1.05]} />
      <NamePlate position={[-1.15, 1.62, -1.05]} />

      {/* ── real-content zones: walk towards them and everything is there ── */}

      {/* LEFT wall: all 13 real projects as a gallery */}
      <ProjectWall position={[-3.55, 0, 0]} rotation={[0, Math.PI / 2, 0]} onAction={onAction} />

      {/* RIGHT wall: the About page content (hero/bio + languages/connect) */}
      <AboutPagePanel position={[3.55, 1.78, -1.15]} rotation={[0, -Math.PI / 2, 0]} />
      <AboutExtrasPanel position={[3.55, 1.78, 1.15]} rotation={[0, -Math.PI / 2, 0]} onAction={onAction} />

      {/* BACK wall: the Contact page content with the real tappable rows */}
      <ContactPagePanel position={[0, 1.55, 4.15]} rotation={[0, Math.PI, 0]} onAction={onAction} />

      {/* decorative hologram globe (mockup detail) */}
      <group position={[2.35, 0, 3.35]}>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.12, 0.17, 0.12, 20]} />
          <meshStandardMaterial color="#07140c" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <sphereGeometry args={[0.28, 24, 16]} />
          <meshBasicMaterial color="#3aa0ff" wireframe transparent opacity={0.55} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <sphereGeometry args={[0.255, 16, 12]} />
          <meshBasicMaterial color="#1668c9" transparent opacity={0.18} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.66, 0]} intensity={0.3} color="#3aa0ff" />
      </group>

      {/* floor waypoints → interactive navigation */}
      <Waypoint position={[0, 0.012, 0.55]} action={{ type: 'goto', id: 'screen' }} onAction={onAction} active={section === 'screen'} />
      <Waypoint position={[-1.15, 0.012, 0.35]} action={{ type: 'goto', id: 'about' }} onAction={onAction} active={section === 'about'} />
      <Waypoint position={[1.15, 0.012, 0.35]} action={{ type: 'goto', id: 'skills' }} onAction={onAction} active={section === 'skills'} />
      <Waypoint position={[0, 0.012, 1.85]} action={{ type: 'goto', id: 'overview' }} onAction={onAction} />
      <Waypoint position={[-2.55, 0.012, 0]} action={{ type: 'goto', id: 'gallery' }} onAction={onAction} />
      <Waypoint position={[2.55, 0.012, 0]} action={{ type: 'goto', id: 'aboutpage' }} onAction={onAction} />
      <Waypoint position={[0, 0.012, 3.15]} action={{ type: 'goto', id: 'contactpage' }} onAction={onAction} />

      {/* neon rails */}
      <mesh position={[0, 0.012, -2.6]}>
        <boxGeometry args={[7, 0.012, 0.012]} />
        <meshBasicMaterial color="#22ff5e" transparent opacity={0.7} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.012, 2.6]}>
        <boxGeometry args={[7, 0.012, 0.012]} />
        <meshBasicMaterial color="#22ff5e" transparent opacity={0.7} toneMapped={false} />
      </mesh>

      {xr && <XRControllers onAction={onAction} />}
    </group>
  );
}
