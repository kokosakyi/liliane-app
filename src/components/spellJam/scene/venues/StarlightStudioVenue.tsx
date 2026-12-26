import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { JumbotronState } from '../../types/game';
import { createJumbotronCanvas, createStudioFloorTexture, drawJumbotron } from '../textures';

interface StarlightStudioVenueProps {
  jumbotron: JumbotronState;
  reducedMotion?: boolean;
  celebrating?: boolean;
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

const PanoramicBackdrop: React.FC<{ url: string; radius?: number; height?: number; y?: number; opacity?: number }> = ({
  url,
  radius = 22,
  height = 18,
  y = 4.6,
  opacity = 0.92,
}) => {
  const tex = useTexture(url);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);
  return (
    <mesh position={[0, y, -2]} rotation={[0, Math.PI, 0]}>
      <cylinderGeometry args={[radius, radius, height, 48, 1, true, -Math.PI * 0.45, Math.PI * 0.9]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} transparent={opacity < 1} opacity={opacity} fog={false} />
    </mesh>
  );
};

export const StarlightStudioVenue: React.FC<StarlightStudioVenueProps> = ({
  jumbotron,
  reducedMotion = false,
  celebrating = false,
}) => {
  const floorTex = useMemo(() => createStudioFloorTexture(), []);
  const jumbotronCanvas = useMemo(() => createJumbotronCanvas(), []);
  const jumbotronTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(jumbotronCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [jumbotronCanvas]);

  useEffect(() => {
    drawJumbotron(jumbotronCanvas, jumbotron);
    jumbotronTex.needsUpdate = true;
  }, [jumbotron, jumbotronCanvas, jumbotronTex]);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      jumbotronTex.dispose();
    };
  }, [floorTex, jumbotronTex]);

  const spot1Ref = useRef<THREE.Mesh>(null);
  const spot2Ref = useRef<THREE.Mesh>(null);
  const eqRefs = useRef<Array<THREE.Mesh | null>>([]);
  const starsRef = useRef<THREE.Group>(null);

  const audiencePositions = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; color: string }> = [];
    const stickColors = ['#38bdf8', '#f472b6', '#fde047', '#34d399', '#a78bfa'];
    for (let row = 0; row < 2; row++) {
      const radius = 8.4 + row * 1.4;
      const count = 16 + row * 4;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.78 + (i / (count - 1)) * Math.PI * 1.56;
        if (Math.abs(angle) < Math.PI * 0.25) continue;
        items.push({
          pos: [Math.sin(angle) * radius, 0.2 + row * 0.55, Math.cos(angle) * radius],
          color: stickColors[(i + row) % stickColors.length],
        });
      }
    }
    return items;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!reducedMotion) {
      if (spot1Ref.current) spot1Ref.current.rotation.z = Math.sin(t * 0.6) * 0.28 + 0.3;
      if (spot2Ref.current) spot2Ref.current.rotation.z = -Math.sin(t * 0.55) * 0.28 - 0.3;
      eqRefs.current.forEach((mesh, i) => {
        if (!mesh) return;
        mesh.scale.y = celebrating
          ? 0.9 + Math.abs(Math.sin(t * 6 + i * 0.7)) * 1.15
          : 0.55 + Math.abs(Math.sin(t * 2.2 + i * 0.9)) * 0.65;
      });
      if (starsRef.current) starsRef.current.rotation.y = t * 0.12;
    }
  });

  return (
    <group>
      <color attach="background" args={['#090d28']} />
      <fog attach="fog" args={['#0b1033', 18, 42]} />

      <BackdropBoundary>
        <Suspense fallback={null}>
          <PanoramicBackdrop url="/assets/spell-jam/backdrop-studio.jpg" radius={19} height={16} y={4.8} opacity={0.95} />
        </Suspense>
      </BackdropBoundary>

      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[18, 48]} />
        <meshStandardMaterial color="#090e26" roughness={0.28} metalness={0.45} />
      </mesh>

      <mesh position={[0, -0.15, 0]} receiveShadow>
        <cylinderGeometry args={[6.2, 6.6, 0.3, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.22} metalness={0.35} />
      </mesh>

      <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.22, 0.085, 12, 64]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.62, 0.075, 12, 64]} />
        <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={1.3} />
      </mesh>

      <group position={[0, 3.85, -5.0]} scale={[0.92, 0.92, 1]}>
        <mesh castShadow>
          <boxGeometry args={[9.2, 4.7, 0.45]} />
          <meshStandardMaterial color="#1e1b4b" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.38, 0.16]}>
          <boxGeometry args={[9.4, 0.18, 0.28]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.9} metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[0, -2.38, 0.16]}>
          <boxGeometry args={[9.4, 0.18, 0.28]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.0} />
        </mesh>
        <mesh position={[0, 0, 0.24]}>
          <planeGeometry args={[8.55, 4.28]} />
          <meshBasicMaterial map={jumbotronTex} toneMapped={false} />
        </mesh>
      </group>

      {[-5.6, 5.6].map((sideX, sIdx) => (
        <group key={sIdx} position={[sideX, 0, -3.2]} rotation={[0, sIdx === 0 ? 0.38 : -0.38, 0]}>
          <mesh position={[0, 2.7, 0]} castShadow>
            <boxGeometry args={[1.1, 5.4, 0.55]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
          {[0, 1, 2, 3, 4].map((bar) => (
            <mesh
              key={bar}
              ref={(el) => {
                eqRefs.current[sIdx * 5 + bar] = el;
              }}
              position={[0, 0.75 + bar * 0.95, 0.3]}
            >
              <boxGeometry args={[0.72, 0.42, 0.12]} />
              <meshStandardMaterial
                color={bar % 2 === 0 ? '#38bdf8' : '#f472b6'}
                emissive={bar % 2 === 0 ? '#38bdf8' : '#f472b6'}
                emissiveIntensity={1.4}
              />
            </mesh>
          ))}
        </group>
      ))}

      <group position={[0, 6.7, -0.4]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.5, 0.14, 10, 48]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        {[-3.2, -1.2, 1.2, 3.2].map((lx, i) => (
          <mesh key={i} position={[lx, -0.22, -0.6]} rotation={[0.35, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.28, 0.38, 12]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
        ))}
      </group>

      <mesh ref={spot1Ref} position={[-3.4, 3.4, -1.2]} rotation={[0.18, 0, 0.3]}>
        <coneGeometry args={[2.1, 7.6, 24, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={celebrating ? 0.14 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={spot2Ref} position={[3.4, 3.4, -1.2]} rotation={[0.18, 0, -0.3]}>
        <coneGeometry args={[2.1, 7.6, 24, 1, true]} />
        <meshBasicMaterial
          color="#f472b6"
          transparent
          opacity={celebrating ? 0.14 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group ref={starsRef} position={[0, 4.6, -2.2]}>
        {[
          [-6.8, 0.5, -1.5],
          [6.8, 0.8, -1.4],
          [-4.8, 2.0, -2.0],
          [4.9, 1.9, -2.1],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0.4, i * 0.8, 0.2]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.85} metalness={0.7} roughness={0.2} />
          </mesh>
        ))}
      </group>

      <group>
        {audiencePositions.map((a, i) => (
          <group key={i} position={a.pos}>
            <mesh position={[0, 0.45, 0]}>
              <capsuleGeometry args={[0.22, 0.5, 6, 8]} />
              <meshStandardMaterial color="#1e1b4b" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshStandardMaterial color="#2e2a66" roughness={0.85} />
            </mesh>
            <mesh position={[0.24, 1.05, 0]} rotation={[0, 0, -0.25]}>
              <cylinderGeometry args={[0.028, 0.028, 0.45, 6]} />
              <meshBasicMaterial color={a.color} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
