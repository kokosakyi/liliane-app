import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { JumbotronState } from '../../types/game';
import { createJumbotronCanvas, createMarqueeTexture, createWoodFloorTexture, drawJumbotron } from '../textures';

interface AuditoriumVenueProps {
  jumbotron: JumbotronState;
  reducedMotion?: boolean;
}

class AssetBoundary extends React.Component<{ fallback?: React.ReactNode; children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? (this.props.fallback ?? null) : this.props.children;
  }
}

const AuditoriumPanorama: React.FC = () => {
  const tex = useTexture('/assets/spell-jam/backdrop-auditorium.jpg');
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);
  return (
    <mesh position={[0, 4.4, -2]} rotation={[0, Math.PI, 0]}>
      <cylinderGeometry args={[18, 18, 15, 48, 1, true, -Math.PI * 0.48, Math.PI * 0.96]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
    </mesh>
  );
};

const RealisticTrophySprite: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const tex = useTexture('/assets/spell-jam/prop-trophy.png');
  const { camera } = useThree();
  const ref = useRef<THREE.Mesh>(null);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.lookAt(camera.position);
    if (!reducedMotion) {
      ref.current.position.y = 0.72 + Math.sin(state.clock.getElapsedTime() * 2.1) * 0.04;
    }
  });
  return (
    <mesh ref={ref} position={[0, 0.72, 0]}>
      <planeGeometry args={[1.38, 1.38]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const AuditoriumVenue: React.FC<AuditoriumVenueProps> = ({
  jumbotron,
  reducedMotion = false,
}) => {
  const woodTex = useMemo(() => createWoodFloorTexture(), []);
  const marqueeTex = useMemo(() => createMarqueeTexture('SPELL-JAM GRAND BEE'), []);
  const boardCanvas = useMemo(() => createJumbotronCanvas(), []);
  const boardTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(boardCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [boardCanvas]);

  const trophyRef = useRef<THREE.Group>(null);

  useEffect(() => {
    drawJumbotron(boardCanvas, jumbotron);
    boardTex.needsUpdate = true;
  }, [jumbotron, boardCanvas, boardTex]);

  useEffect(() => {
    return () => {
      woodTex.dispose();
      marqueeTex.dispose();
      boardTex.dispose();
    };
  }, [woodTex, marqueeTex, boardTex]);

  useFrame((state) => {
    if (trophyRef.current && !reducedMotion) {
      trophyRef.current.rotation.y = state.clock.getElapsedTime() * 0.7;
    }
  });

  const trophyCupGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.22, 0.08),
      new THREE.Vector2(0.09, 0.16),
      new THREE.Vector2(0.07, 0.34),
      new THREE.Vector2(0.18, 0.44),
      new THREE.Vector2(0.32, 0.78),
      new THREE.Vector2(0.35, 0.94),
      new THREE.Vector2(0.3, 0.96),
      new THREE.Vector2(0.26, 0.8),
      new THREE.Vector2(0.12, 0.48),
      new THREE.Vector2(0.0, 0.46),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  useEffect(() => () => trophyCupGeo.dispose(), [trophyCupGeo]);

  const latheFallback = (
    <group ref={trophyRef} scale={1.12}>
      <mesh geometry={trophyCupGeo} castShadow>
        <meshStandardMaterial color="#fde047" emissive="#d97706" emissiveIntensity={0.28} metalness={0.92} roughness={0.14} />
      </mesh>
    </group>
  );

  return (
    <group>
      <color attach="background" args={['#1c0916']} />
      <fog attach="fog" args={['#220b1b', 18, 42]} />

      <AssetBoundary>
        <Suspense fallback={null}>
          <AuditoriumPanorama />
        </Suspense>
      </AssetBoundary>

      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[15, 0.3, 10.5]} />
        <meshStandardMaterial map={woodTex} roughness={0.32} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.02, 5.25]}>
        <boxGeometry args={[15.1, 0.1, 0.18]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.25} />
      </mesh>

      {[-4.5, -2.7, -0.9, 0.9, 2.7, 4.5].map((fx, i) => (
        <mesh key={i} position={[fx, 0.08, 4.85]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#fef08a" emissive="#fbbf24" emissiveIntensity={1.5} />
        </mesh>
      ))}

      {[-5.6, -4.9, -4.25, 4.25, 4.9, 5.6].map((cx, i) => (
        <mesh key={i} position={[cx, 3.4, -3.55]} scale={[1, 1, 0.65]} castShadow>
          <cylinderGeometry args={[0.46, 0.52, 7.2, 16]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#9f1239' : '#be123c'} roughness={0.72} />
        </mesh>
      ))}
      {[-4.9, 4.9].map((tx, i) => (
        <mesh key={i} position={[tx, 2.2, -3.3]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.07, 10, 24]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.72} roughness={0.26} />
        </mesh>
      ))}
      {[-4.5, -2.25, 0, 2.25, 4.5].map((vx, i) => (
        <mesh key={i} position={[vx, 6.65, -3.35]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.55, 2.0, 8, 14]} />
          <meshStandardMaterial color="#881337" roughness={0.72} />
        </mesh>
      ))}

      <group position={[0, 5.25, -4.6]} scale={[0.84, 0.84, 1]}>
        <mesh>
          <boxGeometry args={[7.4, 1.38, 0.4]} />
          <meshStandardMaterial color="#78350f" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.22]}>
          <planeGeometry args={[7.0, 1.2]} />
          <meshBasicMaterial map={marqueeTex} toneMapped={false} />
        </mesh>
      </group>

      <group position={[0, 3.0, -4.7]} scale={[0.86, 0.86, 1]}>
        <mesh>
          <boxGeometry args={[7.2, 3.6, 0.35]} />
          <meshStandardMaterial color="#92400e" metalness={0.55} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.19]}>
          <planeGeometry args={[6.75, 3.25]} />
          <meshBasicMaterial map={boardTex} toneMapped={false} />
        </mesh>
      </group>

      {/* Velvet Pedestal with Nano Banana Golden Trophy */}
      <group position={[3.5, 0, -1.65]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.46, 0.54, 1.04, 24]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.58} />
        </mesh>
        <mesh position={[0, 1.06, 0]}>
          <cylinderGeometry args={[0.5, 0.48, 0.08, 24]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.56, 32]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
        <group position={[0, 1.1, 0]}>
          <AssetBoundary fallback={latheFallback}>
            <Suspense fallback={latheFallback}>
              <RealisticTrophySprite reducedMotion={reducedMotion} />
            </Suspense>
          </AssetBoundary>
        </group>
      </group>

      <group position={[-1.35, 0, 1.2]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 0.08, 18]} />
          <meshStandardMaterial color="#d97706" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.025, 0.032, 1.32, 12]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.42, 0]}>
          <sphereGeometry args={[0.078, 16, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
};
