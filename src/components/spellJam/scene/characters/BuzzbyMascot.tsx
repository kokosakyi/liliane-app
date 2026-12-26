import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterStyle } from '../../types/game';

interface BuzzbyMascotProps {
  center?: [number, number, number];
  isExcited?: boolean;
  reducedMotion?: boolean;
  characterStyle?: CharacterStyle;
}

class MascotTextureBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const RealisticBuzzbySprite: React.FC<{ isExcited: boolean; reducedMotion: boolean }> = ({
  isExcited,
  reducedMotion,
}) => {
  const texture = useTexture('/assets/spell-jam/mascot-buzzby.png');
  const { camera } = useThree();
  const spriteRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Group>(null);

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (spriteRef.current) {
      spriteRef.current.lookAt(camera.position);
      const flutter = reducedMotion ? 1 : 1 + Math.sin(t * 28) * 0.032;
      spriteRef.current.scale.set(flutter, 1 / flutter, 1);
      spriteRef.current.rotation.z += Math.sin(t * (isExcited ? 8 : 3)) * 0.08;
    }
    if (trailRef.current && !reducedMotion) {
      trailRef.current.children.forEach((child, idx) => {
        child.position.y = Math.sin(t * 6 + idx * 1.4) * 0.16;
        const s = 0.7 + Math.abs(Math.sin(t * 5 + idx)) * 0.5;
        child.scale.setScalar(s);
      });
    }
  });

  return (
    <group>
      <mesh ref={spriteRef}>
        <planeGeometry args={[1.15, 1.15]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.08} side={THREE.DoubleSide} />
      </mesh>
      <group ref={trailRef}>
        {[
          [-0.45, 0.0, -0.1],
          [-0.68, -0.06, -0.18],
          [0.42, 0.08, -0.12],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <octahedronGeometry args={[0.065, 0]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const ProceduralBuzzbyMesh: React.FC<{ isExcited: boolean; reducedMotion: boolean }> = ({
  isExcited,
  reducedMotion,
}) => {
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const flap = Math.sin(t * (reducedMotion ? 10 : isExcited ? 46 : 38)) * 0.45;
    if (leftWingRef.current && rightWingRef.current) {
      leftWingRef.current.rotation.z = 0.35 + flap;
      rightWingRef.current.rotation.z = -0.35 - flap;
    }
  });

  return (
    <group scale={0.78}>
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[1.0, 1.22, 1.0]} castShadow>
        <sphereGeometry args={[0.3, 20, 20]} />
        <meshStandardMaterial color="#facc15" roughness={0.28} metalness={0.12} />
      </mesh>
      {[-0.1, 0.09].map((z, i) => (
        <mesh key={i} position={[0, 0, z]}>
          <torusGeometry args={[0.275, 0.048, 10, 24]} />
          <meshStandardMaterial color="#27160b" roughness={0.45} />
        </mesh>
      ))}
      <mesh ref={leftWingRef} position={[0.26, 0.22, -0.05]} rotation={[0.2, 0.15, 0.35]} scale={[1.35, 0.22, 0.8]}>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={0.4} transparent opacity={0.58} roughness={0.12} />
      </mesh>
      <mesh ref={rightWingRef} position={[-0.26, 0.22, -0.05]} rotation={[0.2, -0.15, -0.35]} scale={[1.35, 0.22, 0.8]}>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#7dd3fc" emissiveIntensity={0.4} transparent opacity={0.58} roughness={0.12} />
      </mesh>
    </group>
  );
};

export const BuzzbyMascot: React.FC<BuzzbyMascotProps> = ({
  center = [0, 2.75, 0.6],
  isExcited = false,
  reducedMotion = false,
  characterStyle = 'realistic',
}) => {
  const beeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!beeRef.current) return;

    if (reducedMotion) {
      beeRef.current.position.set(center[0], center[1] + Math.sin(t * 1.4) * 0.08, center[2]);
    } else if (isExcited) {
      const angle = t * 4.2;
      beeRef.current.position.set(
        center[0] + Math.sin(angle) * 1.35,
        center[1] + 0.5 + Math.cos(angle * 2) * 0.32,
        center[2] + Math.cos(angle) * 0.65
      );
    } else {
      beeRef.current.position.set(
        center[0] + Math.sin(t * 0.9) * 1.25,
        center[1] + Math.sin(t * 1.8) * 0.22,
        center[2] + Math.cos(t * 0.9) * 0.45
      );
    }
  });

  const fallback = <ProceduralBuzzbyMesh isExcited={isExcited} reducedMotion={reducedMotion} />;

  return (
    <group ref={beeRef} position={center}>
      {characterStyle === 'realistic' ? (
        <MascotTextureBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <RealisticBuzzbySprite isExcited={isExcited} reducedMotion={reducedMotion} />
          </Suspense>
        </MascotTextureBoundary>
      ) : (
        fallback
      )}
    </group>
  );
};
