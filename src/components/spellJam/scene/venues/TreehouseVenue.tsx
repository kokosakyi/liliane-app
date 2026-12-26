import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { JumbotronState } from '../../types/game';
import { createJumbotronCanvas, createWoodFloorTexture, drawJumbotron } from '../textures';

interface TreehouseVenueProps {
  jumbotron: JumbotronState;
  reducedMotion?: boolean;
}

class BackdropBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const TreehousePanorama: React.FC = () => {
  const tex = useTexture('/assets/spell-jam/backdrop-treehouse.jpg');
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);
  return (
    <mesh position={[0, 4.9, -2]} rotation={[0, Math.PI, 0]}>
      <cylinderGeometry args={[20, 20, 17, 48, 1, true, -Math.PI * 0.48, Math.PI * 0.96]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
    </mesh>
  );
};

export const TreehouseVenue: React.FC<TreehouseVenueProps> = ({
  jumbotron,
  reducedMotion = false,
}) => {
  const deckTex = useMemo(() => createWoodFloorTexture(), []);
  const boardCanvas = useMemo(() => createJumbotronCanvas(), []);
  const boardTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(boardCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [boardCanvas]);

  const cloudsRef = useRef<THREE.Group>(null);
  const firefliesRef = useRef<THREE.Group>(null);

  useEffect(() => {
    drawJumbotron(boardCanvas, jumbotron);
    boardTex.needsUpdate = true;
  }, [jumbotron, boardCanvas, boardTex]);

  useEffect(() => {
    return () => {
      deckTex.dispose();
      boardTex.dispose();
    };
  }, [deckTex, boardTex]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((c, i) => {
        c.position.x = ((c.userData.baseX + t * 0.18 + i * 2) % 24) - 12;
      });
    }
    if (firefliesRef.current) {
      firefliesRef.current.children.forEach((f, i) => {
        f.position.y = f.userData.baseY + Math.sin(t * 1.8 + i * 1.2) * 0.25;
      });
    }
  });

  return (
    <group>
      <color attach="background" args={['#7dd3fc']} />
      <fog attach="fog" args={['#bae6fd', 20, 48]} />

      <BackdropBoundary>
        <Suspense fallback={null}>
          <TreehousePanorama />
        </Suspense>
      </BackdropBoundary>

      <mesh position={[0, -4.6, -2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[32, 48]} />
        <meshStandardMaterial color="#22c55e" roughness={0.9} />
      </mesh>

      <mesh position={[0, -0.18, 0]} receiveShadow>
        <cylinderGeometry args={[6.4, 6.2, 0.36, 12]} />
        <meshStandardMaterial map={deckTex} roughness={0.62} />
      </mesh>

      {[-4.8, -3.2, 3.2, 4.8].map((rx, i) => (
        <mesh key={i} position={[rx, 0.55, -2.9]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.3, 10]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
      ))}

      <group position={[-4.5, 0, -3.8]}>
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.85, 1.35, 7.2, 16]} />
          <meshStandardMaterial color="#713f12" roughness={0.88} />
        </mesh>
        {[
          [0, 6.6, 0, 2.3, '#22c55e'],
          [-1.5, 5.9, 0.6, 1.75, '#16a34a'],
          [1.6, 6.1, 0.4, 1.65, '#4ade80'],
        ].map(([x, y, z, r, col], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
            <sphereGeometry args={[r as number, 18, 16]} />
            <meshStandardMaterial color={col as string} roughness={0.82} />
          </mesh>
        ))}
      </group>

      <group position={[0, 3.35, -4.2]} scale={[0.92, 0.92, 1]}>
        <mesh castShadow>
          <boxGeometry args={[7.8, 4.1, 0.34]} />
          <meshStandardMaterial color="#92400e" roughness={0.65} />
        </mesh>
        {[-2.8, 2.8].map((lx, i) => (
          <mesh key={i} position={[lx, -2.35, -0.05]} rotation={[0.08, 0, i === 0 ? -0.1 : 0.1]} castShadow>
            <boxGeometry args={[0.32, 2.2, 0.3]} />
            <meshStandardMaterial color="#78350f" roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.19]}>
          <planeGeometry args={[7.25, 3.62]} />
          <meshBasicMaterial map={boardTex} toneMapped={false} />
        </mesh>
      </group>

      <group position={[3.9, 0.78, -2.3]} rotation={[0, -0.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.65, 1.56, 0.5]} />
          <meshStandardMaterial color="#b45309" roughness={0.68} />
        </mesh>
        {[
          [-0.5, 0.4, '#ef4444', 0.1],
          [-0.25, 0.4, '#3b82f6', -0.05],
          [0.0, 0.4, '#f59e0b', 0.04],
          [0.25, 0.4, '#10b981', -0.1],
          [0.5, 0.4, '#8b5cf6', 0.06],
          [-0.45, -0.22, '#ec4899', -0.08],
          [-0.15, -0.22, '#06b6d4', 0.05],
          [0.15, -0.22, '#f97316', -0.04],
          [0.45, -0.22, '#22c55e', 0.12],
        ].map(([bx, by, col, rz], i) => (
          <mesh key={i} position={[bx as number, by as number, 0.14]} rotation={[0, 0, rz as number]}>
            <boxGeometry args={[0.2, 0.46, 0.34]} />
            <meshStandardMaterial color={col as string} roughness={0.48} />
          </mesh>
        ))}
      </group>

      <group position={[-4.15, 0, -2.0]}>
        <mesh position={[0, 0.32, 0]} rotation={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.64, 0.64, 0.64]} />
          <meshStandardMaterial color="#f472b6" roughness={0.42} />
        </mesh>
        <mesh position={[0.68, 0.28, 0.28]} rotation={[0, -0.25, 0]} castShadow>
          <boxGeometry args={[0.56, 0.56, 0.56]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.42} />
        </mesh>
        <mesh position={[0.26, 0.86, 0.12]} rotation={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#fde047" roughness={0.42} />
        </mesh>
      </group>

      <group ref={cloudsRef}>
        {[
          [-7, 7.6, -12, 1.1],
          [3, 8.2, -13, 0.95],
        ].map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} scale={s} userData={{ baseX: x }}>
            <mesh>
              <sphereGeometry args={[1.1, 14, 12]} />
              <meshStandardMaterial color="#ffffff" roughness={0.95} />
            </mesh>
            <mesh position={[0.95, -0.2, 0]}>
              <sphereGeometry args={[0.8, 12, 10]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      <group ref={firefliesRef}>
        {[
          [-2.8, 2.2, -1.2],
          [2.4, 2.8, -1.5],
          [-1.2, 3.6, -1.8],
          [1.6, 1.9, -0.8],
          [3.6, 3.2, -2.2],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} userData={{ baseY: y }}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        ))}
      </group>
    </group>
  );
};
