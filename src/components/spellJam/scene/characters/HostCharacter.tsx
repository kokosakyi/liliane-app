import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { CharacterStyle } from '../../types/game';

interface HostCharacterProps {
  characterStyle?: CharacterStyle;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  isSpeaking?: boolean;
  isCelebrating?: boolean;
}

class HostTextureBoundary extends React.Component<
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

const RealisticHostSprite: React.FC<{ isSpeaking: boolean; isCelebrating: boolean }> = ({
  isSpeaking,
  isCelebrating,
}) => {
  const texture = useTexture('/assets/spell-jam/host-barnaby.png');
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const waveRingRef = useRef<THREE.Mesh>(null);

  const img = texture.image as { width?: number; height?: number } | undefined;
  const aspect = img && img.width && img.height ? img.width / img.height : 0.75;
  const height = 2.68;
  const width = height * aspect;

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    if (!groupRef.current || !spriteRef.current) return;

    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const dx = camera.position.x - worldPos.x;
    const dz = camera.position.z - worldPos.z;
    const targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz) * 0.4, -0.35, 0.35);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetYaw, Math.min(1, dt * 6));

    const bounceY = isCelebrating
      ? Math.abs(Math.sin(t * 7.0)) * 0.28
      : isSpeaking
      ? Math.abs(Math.sin(t * 9.5)) * 0.06
      : Math.sin(t * 2.0) * 0.02;

    const rotZ = isSpeaking ? Math.sin(t * 6.5) * 0.032 : Math.sin(t * 1.2) * 0.012;
    const sy = 1 + (isSpeaking ? Math.abs(Math.sin(t * 9.5)) * 0.024 : Math.sin(t * 2.0) * 0.012);

    const lerp = Math.min(1, dt * 9);
    spriteRef.current.position.y = THREE.MathUtils.lerp(spriteRef.current.position.y, height / 2 + bounceY, lerp);
    spriteRef.current.rotation.z = THREE.MathUtils.lerp(spriteRef.current.rotation.z, rotZ, lerp);
    spriteRef.current.scale.y = THREE.MathUtils.lerp(spriteRef.current.scale.y, sy, lerp);

    if (waveRingRef.current) {
      waveRingRef.current.visible = isSpeaking;
      if (isSpeaking) {
        const pulse = 1 + ((t * 2.8) % 1) * 0.85;
        waveRingRef.current.scale.set(pulse, pulse, 1);
        const mat = waveRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.65 * (1 - ((t * 2.8) % 1));
      }
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={spriteRef} position={[0, height / 2, 0]} castShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} transparent alphaTest={0.08} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={waveRingRef} position={[0, 1.95, 0.2]} visible={false}>
        <ringGeometry args={[0.38, 0.45, 32]} />
        <meshBasicMaterial color="#fde047" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

const ProceduralHostMesh: React.FC<{ isSpeaking: boolean; isCelebrating: boolean }> = ({
  isSpeaking,
  isCelebrating,
}) => {
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    if (!bodyRef.current || !headRef.current || !rightArmRef.current || !leftArmRef.current) return;

    const lerp = Math.min(1, dt * 8);
    bodyRef.current.position.y = THREE.MathUtils.lerp(
      bodyRef.current.position.y,
      isCelebrating ? Math.abs(Math.sin(t * 7)) * 0.2 : Math.sin(t * 2) * 0.025,
      lerp
    );
    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, Math.sin(t * 1.1) * 0.14, lerp);
    headRef.current.rotation.x = THREE.MathUtils.lerp(
      headRef.current.rotation.x,
      isSpeaking ? Math.sin(t * 10) * 0.06 : 0,
      lerp
    );
    rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
      rightArmRef.current.rotation.x,
      isCelebrating ? -2.2 + Math.sin(t * 10) * 0.2 : -0.95 + (isSpeaking ? Math.sin(t * 6) * 0.14 : 0),
      lerp
    );
    leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
      leftArmRef.current.rotation.x,
      isCelebrating ? -2.2 - Math.sin(t * 10) * 0.2 : -0.55 + Math.sin(t * 1.8) * 0.08,
      lerp
    );
    if (mouthRef.current) {
      mouthRef.current.scale.y = isSpeaking ? 0.65 + Math.abs(Math.sin(t * 16)) * 0.9 : isCelebrating ? 1.2 : 0.5;
    }
  });

  return (
    <group ref={bodyRef}>
      {[-0.15, 0.15].map((x, idx) => (
        <group key={idx} position={[x, 0.34, 0]}>
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.1, 0.28, 8, 12]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.12} />
          </mesh>
          <mesh position={[0, -0.24, 0.07]} castShadow receiveShadow>
            <boxGeometry args={[0.2, 0.12, 0.34]} />
            <meshStandardMaterial color="#090d16" roughness={0.2} metalness={0.45} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.31, 0.4, 0.95, 22]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.3} metalness={0.22} />
      </mesh>
      <group ref={leftArmRef} position={[0.39, 1.32, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 8, 12]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.32} metalness={0.2} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[-0.39, 1.32, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.34, 8, 12]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.32} metalness={0.2} />
        </mesh>
      </group>
      <group ref={headRef} position={[0, 1.84, 0]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.38, 24, 24]} />
          <meshStandardMaterial color="#f2c49e" roughness={0.46} />
        </mesh>
        <mesh ref={mouthRef} position={[0, -0.16, 0.34]} scale={[1, 0.5, 0.4]}>
          <sphereGeometry args={[0.072, 12, 12]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.15, -0.06]} castShadow>
          <sphereGeometry args={[0.38, 20, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.42} />
        </mesh>
      </group>
    </group>
  );
};

export const HostCharacter: React.FC<HostCharacterProps> = ({
  characterStyle = 'realistic',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  isSpeaking = false,
  isCelebrating = false,
}) => {
  const fallback = <ProceduralHostMesh isSpeaking={isSpeaking} isCelebrating={isCelebrating} />;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.56, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      {characterStyle === 'realistic' ? (
        <HostTextureBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <RealisticHostSprite isSpeaking={isSpeaking} isCelebrating={isCelebrating} />
          </Suspense>
        </HostTextureBoundary>
      ) : (
        fallback
      )}
    </group>
  );
};
